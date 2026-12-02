import { PostHogConfig } from "posthog-js";
export declare const TIDIO_POSTHOG_HOST = "https://jezyk.tidio.com";
export interface PosthogOptions {
    apiKey: string;
    host?: string;
    instanceName?: string;
    config?: Partial<PostHogConfig>;
}
export declare const configurePosthog: (options?: PosthogOptions) => void;
export declare const capturePosthogEvent: (eventName: string, properties: Record<string, any>) => void;
export declare const identifyPosthogUser: (userId: string) => void;
export declare const setPosthogPersonProperties: (properties: Record<string, any>) => void;
