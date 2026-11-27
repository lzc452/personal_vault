import { clientConfig } from "@vaultdock/shared/config";
import { zClientConfigSchema } from "@vaultdock/shared/types/config";

import { publicProcedure, router } from "../index";

export const configAppRouter = router({
  clientConfig: publicProcedure
    .output(zClientConfigSchema)
    .query(() => clientConfig),
});
