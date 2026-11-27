import { PluginManager } from "@vaultdock/shared/plugins";

const pluginLoaderStateKey = "__vaultdock_plugins_loader_state__";

const globalPluginLoaderState = globalThis as typeof globalThis & {
  [pluginLoaderStateKey]?: {
    loaded: boolean;
    loading?: Promise<void>;
  };
};

const pluginLoaderState = (globalPluginLoaderState[pluginLoaderStateKey] ??= {
  loaded: false,
});

export async function loadAllPlugins() {
  if (pluginLoaderState.loaded) {
    return;
  }
  if (pluginLoaderState.loading) {
    await pluginLoaderState.loading;
    return;
  }
  pluginLoaderState.loading = (async () => {
    // Load plugins here. Order of plugin loading matter.
    // Asset store providers (order matters - last one wins)
    await import("@vaultdock/plugins/assetstore-filesystem");
    await import("@vaultdock/plugins/assetstore-s3");
    // Queue provider(s)
    await import("@vaultdock/plugins/queue-liteque");
    await import("@vaultdock/plugins/queue-restate");
    await import("@vaultdock/plugins/search-meilisearch");
    await import("@vaultdock/plugins/vectorstore-meilisearch");
    // Rate limiters (order matters - last one wins)
    await import("@vaultdock/plugins/ratelimit-memory");
    await import("@vaultdock/plugins/ratelimit-redis");
    PluginManager.logAllPlugins();
    pluginLoaderState.loaded = true;
  })();

  try {
    await pluginLoaderState.loading;
  } finally {
    pluginLoaderState.loading = undefined;
  }
}
