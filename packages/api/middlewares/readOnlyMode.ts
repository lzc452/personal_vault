import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";

import serverConfig from "@vaultdock/shared/config";
import { getReadOnlyModeError } from "@vaultdock/shared/readOnlyMode";

export const rejectMutationInReadOnlyMode = createMiddleware(
  async (_c, next) => {
    const message = getReadOnlyModeError(serverConfig);
    if (message) {
      throw new HTTPException(403, { message });
    }
    return next();
  },
);
