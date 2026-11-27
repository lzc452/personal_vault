import createClient from "openapi-fetch";

import type { components, paths } from "./vaultdock-api.d.ts";

/**
 * @deprecated Use createVaultDockClient instead.
 */
export const createHoarderClient = createClient<paths>;

export const createVaultDockClient = createClient<paths>;

export type VaultDockAPISchemas = components["schemas"];
