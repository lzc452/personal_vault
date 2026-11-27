import {
  initEventLogger,
  initTracing,
  loadAllPlugins,
} from "@vaultdock/shared-server";

await loadAllPlugins();
await initTracing("web");
await initEventLogger("web");
