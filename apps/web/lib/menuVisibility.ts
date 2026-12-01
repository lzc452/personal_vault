/**
 * 菜单可见性开关。
 *
 * 目的：暂时隐藏部分菜单入口，**不删除页面与源码**。想恢复某个入口，把它的
 * 名字从下面的集合里删掉即可，其余不用动。
 *
 * 注意：这里只控制"菜单是否显示"，对应路由仍然可以直接访问。隐藏菜单不等于
 * 禁用功能——如果要做权限级禁用，得在页面和 API 层各自加校验。
 */

/** 设置页侧边栏隐藏的路径 */
export const HIDDEN_SETTINGS_PATHS: ReadonlySet<string> = new Set([
  "/settings/feeds", // RSS 订阅
  "/settings/rules", // 规则
  "/settings/webhooks", // 网络钩子
]);

/** 右上角用户菜单里可隐藏的条目 */
export type ProfileMenuItem =
  | "keyboard_shortcuts"
  | "documentation"
  | "follow_us_on_x";

export const HIDDEN_PROFILE_MENU_ITEMS: ReadonlySet<ProfileMenuItem> = new Set([
  "keyboard_shortcuts", // 键盘快捷键
  "documentation", // 文档
  "follow_us_on_x", // 在 X 上关注我们
]);

export function isProfileMenuItemVisible(item: ProfileMenuItem): boolean {
  return !HIDDEN_PROFILE_MENU_ITEMS.has(item);
}
