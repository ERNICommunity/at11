// Preloaded via `node --import ./dist/telemetry.js` so telemetry is initialized
// before any instrumented module (http, express, ...) is loaded.
import { register } from "node:module";

const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;
if (connectionString) {
    // OpenTelemetry instrumentation patches modules through require hooks,
    // which do not see ESM imports without this loader hook.
    register("@opentelemetry/instrumentation/hook.mjs", import.meta.url);

    const appInsights = await import("applicationinsights");
    appInsights
        .setup(connectionString)
        .setAutoCollectConsole(true, true)
        .setDistributedTracingMode(
            appInsights.DistributedTracingModes.AI_AND_W3C,
        )
        .start();
}
