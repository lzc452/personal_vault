import { Command } from "@commander-js/extra-typings";
import { readFileSync } from "node:fs";

declare const __VAULTDOCK_SKILL_CONTENT__: string;

const skillContent =
  typeof __VAULTDOCK_SKILL_CONTENT__ === "string"
    ? __VAULTDOCK_SKILL_CONTENT__
    : readFileSync(
        new URL("../../../../skills/SKILL.md", import.meta.url),
        "utf8",
      );

export const skillCmd = new Command()
  .name("skill")
  .description("prints the official VaultDock agent skill")
  .action(() => {
    process.stdout.write(skillContent);
  });
