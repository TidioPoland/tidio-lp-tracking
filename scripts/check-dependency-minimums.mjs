#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Consumers such as homepage-ayro install with yarn `npmMinimalAgeGate: 3d`.
const minAgeDays = Number(process.env.MIN_DEPENDENCY_AGE_DAYS ?? 3);
const DAY_MS = 24 * 60 * 60 * 1000;

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const run = (command, args) => execFileSync(command, args, { stdio: "inherit" });

const parseMinimums = (dependencies) =>
    Object.entries(dependencies).map(([name, range]) => {
        const match = /^(?:\^|~|>=|=)?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/.exec(range);
        if (!match) {
            throw new Error(`${name}: unsupported range "${range}"; use ^x.y.z, ~x.y.z, >=x.y.z or x.y.z`);
        }
        return { name, version: match[1] };
    });

const checkAge = (minimums) => {
    const errors = [];
    for (const { name, version } of minimums) {
        const times = JSON.parse(execFileSync("npm", ["view", name, "time", "--json"], { encoding: "utf8" }));
        const published = times[version];
        if (!published) {
            errors.push(`${name}@${version} is not published`);
            continue;
        }
        const publishedAt = Date.parse(published);
        if (Date.now() - publishedAt < minAgeDays * DAY_MS) {
            const installableFrom = new Date(publishedAt + minAgeDays * DAY_MS).toISOString();
            errors.push(
                `${name}@${version} was published ${published}; a ${minAgeDays}-day age gate accepts it from ${installableFrom}`,
            );
            continue;
        }
        console.log(`✓ ${name}@${version} published ${published}`);
    }
    if (errors.length > 0) {
        throw new Error(`Minimum versions too new or missing:\n  ${errors.join("\n  ")}`);
    }
};

const typecheckAgainstMinimums = (minimums) => {
    try {
        run("npm", ["install", "--no-save", ...minimums.map(({ name, version }) => `${name}@${version}`)]);
        for (const { name, version } of minimums) {
            const installed = readJson(`node_modules/${name}/package.json`).version;
            if (installed !== version) {
                throw new Error(`${name}: expected ${version} in node_modules, found ${installed}`);
            }
        }
        run("npx", ["tsc", "--noEmit"]);
        console.log("✓ Sources type-check against the minimum versions");
    } finally {
        run("npm", ["ci"]);
    }
};

try {
    const minimums = parseMinimums(readJson("package.json").dependencies ?? {});
    checkAge(minimums);
    typecheckAgainstMinimums(minimums);
} catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
}
