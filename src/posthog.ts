import posthog, { PostHog, PostHogConfig } from "posthog-js";
import { hasAnalyticsConsent } from "./cookiebot";

export const TIDIO_POSTHOG_HOST = "https://jezyk.tidio.com";
const POSTHOG_UI_HOST = "https://eu.posthog.com";
const TIDIO_POSTHOG_INSTANCE_NAME = "tidio";

export interface PosthogOptions {
    apiKey: string;
    host?: string;
    instanceName?: string;
    config?: Partial<PostHogConfig>;
}

let posthogOptions: PosthogOptions | null = null;
let posthogClient: PostHog | null = null;
let hasInitFailed = false;

export const configurePosthog = (options?: PosthogOptions) => {
    if (!posthogOptions && options?.apiKey) {
        posthogOptions = options;
    }
};

const startPosthog = (): PostHog | null => {
    if (posthogClient || !posthogOptions || hasInitFailed) {
        return posthogClient;
    }

    const {
        apiKey,
        host = TIDIO_POSTHOG_HOST,
        instanceName = TIDIO_POSTHOG_INSTANCE_NAME,
        config,
    } = posthogOptions;

    try {
        posthogClient = posthog.init(
            apiKey,
            {
                api_host: host,
                ui_host: POSTHOG_UI_HOST,
                autocapture: false,
                capture_pageview: false,
                capture_pageleave: false,
                rageclick: false,
                capture_dead_clicks: false,
                capture_heatmaps: false,
                capture_performance: false,
                capture_exceptions: false,
                disable_session_recording: true,
                disable_surveys: true,
                disable_product_tours: true,
                disable_conversations: true,
                disable_web_experiments: true,
                advanced_disable_flags: true,
                ...config,
            },
            instanceName,
        );
    } catch (error) {
        hasInitFailed = true;
        console.warn("PostHog failed to initialize; Amplitude tracking is unaffected.", error);
    }

    return posthogClient;
};

const withPosthog = (call: (instance: PostHog) => void) => {
    if (typeof window === "undefined" || !hasAnalyticsConsent()) {
        return;
    }

    try {
        const instance = startPosthog();
        if (instance) {
            call(instance);
        }
    } catch (error) {
        console.warn("PostHog call failed; Amplitude tracking is unaffected.", error);
    }
};

export const capturePosthogEvent = (eventName: string, properties: Record<string, any>) => {
    withPosthog((instance) => instance.capture(eventName, properties));
};

export const identifyPosthogUser = (userId: string) => {
    withPosthog((instance) => instance.identify(userId));
};

export const setPosthogPersonProperties = (properties: Record<string, any>) => {
    withPosthog((instance) => instance.setPersonProperties(properties));
};
