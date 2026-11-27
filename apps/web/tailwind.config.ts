import type { Config } from "tailwindcss";

import web from "@vaultdock/tailwind-config/web";

const config = {
  content: [
    ...web.content,
    "../../packages/shared-react/components/**/*.{ts,tsx}",
  ],
  presets: [web],
} satisfies Config;

export default config;
