import React from "react";
import { z } from "zod";

export const DEFAULT_BADGE_CACHE_EXPIRE_MS = 60 * 60 * 1000; // 1 hour
export const DEFAULT_SHOW_COUNT_BADGE = false;

const zSettingsSchema = z.object({
  apiKey: z.string(),
  apiKeyId: z.string().optional(),
  address: z.string().optional().default("https://vault.appdockai.cn"),
  theme: z.enum(["light", "dark", "system"]).optional().default("system"),
  showCountBadge: z.boolean().default(DEFAULT_SHOW_COUNT_BADGE),
  useBadgeCache: z.boolean().default(true),
  badgeCacheExpireMs: z.number().min(0).default(DEFAULT_BADGE_CACHE_EXPIRE_MS),
  customHeaders: z.record(z.string(), z.string()).optional().default({}),
  useSingleFile: z.boolean().default(true),
  singleFileIncludeImages: z.boolean().default(true),
  // 默认关闭：打开面板只做预填，必须用户点「Save bookmark」才入库。
  // 上游默认 true 会导致「打开面板即入库」，产生大量无效书签。
  autoSave: z.boolean().default(false),
});

const DEFAULT_SETTINGS: Settings = {
  apiKey: "",
  address: "https://vault.appdockai.cn",
  theme: "system",
  showCountBadge: DEFAULT_SHOW_COUNT_BADGE,
  useBadgeCache: true,
  badgeCacheExpireMs: DEFAULT_BADGE_CACHE_EXPIRE_MS,
  customHeaders: {},
  useSingleFile: true,
  singleFileIncludeImages: true,
  autoSave: false,
};

// 一次性迁移标记：老版本升级上来的 profile 里可能还存着 autoSave: true，
// 只改默认值对已安装用户无效，因此首次读取设置时强制翻成 false 并落盘。
const CONFIRM_MIGRATION_KEY = "lkConfirmV2";

export type Settings = z.infer<typeof zSettingsSchema>;

const STORAGE = chrome.storage.sync;

export default function usePluginSettings() {
  const [settings, setSettingsInternal] =
    React.useState<Settings>(DEFAULT_SETTINGS);

  const [isInit, setIsInit] = React.useState(false);

  React.useEffect(() => {
    if (!isInit) {
      getPluginSettings().then((settings) => {
        setSettingsInternal(settings);
        setIsInit(true);
      });
    }
    const onChange = (
      changes: Record<string, chrome.storage.StorageChange>,
    ) => {
      if (changes.settings === undefined) {
        return;
      }
      const parsedSettings = zSettingsSchema.safeParse(
        changes.settings.newValue,
      );
      if (parsedSettings.success) {
        setSettingsInternal(parsedSettings.data);
      }
    };
    STORAGE.onChanged.addListener(onChange);
    return () => {
      STORAGE.onChanged.removeListener(onChange);
    };
  }, []);

  const setSettings = async (s: (_: Settings) => Settings) => {
    const newVal = s(settings);
    await STORAGE.set({ settings: newVal });
  };

  return { settings, setSettings, isLoaded: isInit };
}

export async function getPluginSettings() {
  const parsedSettings = zSettingsSchema.safeParse(
    (await STORAGE.get("settings")).settings,
  );
  let settings = parsedSettings.success
    ? parsedSettings.data
    : DEFAULT_SETTINGS;

  // 幂等迁移：标记存在就跳过；只关掉 autoSave，不动其它字段。
  try {
    const migrated = (await STORAGE.get(CONFIRM_MIGRATION_KEY))[
      CONFIRM_MIGRATION_KEY
    ];
    if (!migrated) {
      settings = { ...settings, autoSave: false };
      await STORAGE.set({ settings, [CONFIRM_MIGRATION_KEY]: true });
    }
  } catch {
    // 迁移失败（storage 被禁用等）不影响本次读取，沿用当前 settings。
  }

  return settings;
}

export function subscribeToSettingsChanges(
  callback: (settings: Settings) => void,
) {
  STORAGE.onChanged.addListener((changes) => {
    if (changes.settings === undefined) {
      return;
    }
    const parsedSettings = zSettingsSchema.safeParse(changes.settings.newValue);
    if (parsedSettings.success) {
      callback(parsedSettings.data);
    } else {
      callback(DEFAULT_SETTINGS);
    }
  });
}
