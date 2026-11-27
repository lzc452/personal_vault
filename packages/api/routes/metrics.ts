// Import stats to register Prometheus metrics
import "@vaultdock/trpc/stats";

import { prometheus } from "@hono/prometheus";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { register } from "prom-client";

import serverConfig from "@vaultdock/shared/config";

type PrometheusHandlers = ReturnType<typeof prometheus>;

const globalForPrometheus = globalThis as typeof globalThis & {
  __vaultdockApiPrometheus?: PrometheusHandlers;
};

const prometheusHandlers = (globalForPrometheus.__vaultdockApiPrometheus ??=
  prometheus({
    registry: register,
    prefix: "vaultdock_",
    collectDefaultMetrics: serverConfig.prometheus.enabled,
  }));

export const { printMetrics, registerMetrics } = prometheusHandlers;

const app = new Hono().get(
  "/",
  bearerAuth({ token: serverConfig.prometheus.metricsToken }),
  printMetrics,
);

export default app;
