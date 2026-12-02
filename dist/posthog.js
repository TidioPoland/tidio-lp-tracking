"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setPosthogPersonProperties = exports.identifyPosthogUser = exports.capturePosthogEvent = exports.configurePosthog = exports.TIDIO_POSTHOG_HOST = void 0;
const posthog_js_1 = __importDefault(require("posthog-js"));
const cookiebot_1 = require("./cookiebot");
exports.TIDIO_POSTHOG_HOST = "https://jezyk.tidio.com";
const POSTHOG_UI_HOST = "https://eu.posthog.com";
const TIDIO_POSTHOG_INSTANCE_NAME = "tidio";
let posthogOptions = null;
let posthogClient = null;
let hasInitFailed = false;
const configurePosthog = (options) => {
    if (!posthogOptions && (options === null || options === void 0 ? void 0 : options.apiKey)) {
        posthogOptions = options;
    }
};
exports.configurePosthog = configurePosthog;
const startPosthog = () => {
    if (posthogClient || !posthogOptions || hasInitFailed) {
        return posthogClient;
    }
    const { apiKey, host = exports.TIDIO_POSTHOG_HOST, instanceName = TIDIO_POSTHOG_INSTANCE_NAME, config, } = posthogOptions;
    try {
        posthogClient = posthog_js_1.default.init(apiKey, Object.assign({ api_host: host, ui_host: POSTHOG_UI_HOST, autocapture: false, capture_pageview: false, capture_pageleave: false, rageclick: false, capture_dead_clicks: false, capture_heatmaps: false, capture_performance: false, capture_exceptions: false, disable_session_recording: true, disable_surveys: true, disable_product_tours: true, disable_conversations: true, disable_web_experiments: true, advanced_disable_flags: true }, config), instanceName);
    }
    catch (error) {
        hasInitFailed = true;
        console.warn("PostHog failed to initialize; Amplitude tracking is unaffected.", error);
    }
    return posthogClient;
};
const withPosthog = (call) => {
    if (typeof window === "undefined" || !(0, cookiebot_1.hasAnalyticsConsent)()) {
        return;
    }
    try {
        const instance = startPosthog();
        if (instance) {
            call(instance);
        }
    }
    catch (error) {
        console.warn("PostHog call failed; Amplitude tracking is unaffected.", error);
    }
};
const capturePosthogEvent = (eventName, properties) => {
    withPosthog((instance) => instance.capture(eventName, properties));
};
exports.capturePosthogEvent = capturePosthogEvent;
const identifyPosthogUser = (userId) => {
    withPosthog((instance) => instance.identify(userId));
};
exports.identifyPosthogUser = identifyPosthogUser;
const setPosthogPersonProperties = (properties) => {
    withPosthog((instance) => instance.setPersonProperties(properties));
};
exports.setPosthogPersonProperties = setPosthogPersonProperties;
