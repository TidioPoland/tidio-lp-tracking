import { ReactNode } from "react";
import { Types } from "@amplitude/analytics-browser";
import { PosthogOptions } from "./posthog";
interface AnalyticsProviderProps {
    apiKey: string;
    children: ReactNode;
    logLevel?: Types.LogLevel;
    posthog?: PosthogOptions;
}
export declare const AnalyticsProvider: ({ apiKey, children, logLevel, posthog }: AnalyticsProviderProps) => import("react/jsx-runtime").JSX.Element;
export {};
