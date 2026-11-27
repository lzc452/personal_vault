import { Hono } from "hono";

import serverConfig from "@vaultdock/shared/config";
import { Context } from "@vaultdock/trpc";

const version = new Hono<{
  Variables: {
    ctx: Context;
  };
}>().get("/", (c) => {
  return c.json({
    version: serverConfig.serverVersion ?? "unknown",
  });
});

export default version;
