import "server-only";

import { context, isSpanContextValid, trace } from "@opentelemetry/api";
import pino from "pino";

const LOG_LEVELS = [
  "fatal",
  "error",
  "warn",
  "info",
  "debug",
  "trace",
  "silent",
] as const;

type LogLevel = (typeof LOG_LEVELS)[number];

function getLogLevel(): LogLevel {
  const configured = process.env.LOG_LEVEL ?? "info";

  return LOG_LEVELS.find((level) => level === configured) ?? "info";
}

function getTraceContext() {
  const span = trace.getSpan(context.active());

  if (!span) {
    return {};
  }

  const spanContext = span.spanContext();

  if (!isSpanContextValid(spanContext)) {
    return {};
  }

  return {
    traceId: spanContext.traceId,
    spanId: spanContext.spanId,
  };
}

export const logger = pino({
  level: getLogLevel(),

  base: {
    service: "todo-app-nextjs",
    environment: process.env.NODE_ENV ?? "development",
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  messageKey: "msg",
  errorKey: "err",

  serializers: {
    err: pino.stdSerializers.err,
  },

  mixin() {
    return getTraceContext();
  },

  redact: {
    paths: [
      "password",
      "token",
      "secret",
      "apiKey",
      "authorization",
      "cookie",
      "accessToken",
      "refreshToken",
      "DATABASE_URL",

      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers['x-api-key']",

      "headers.authorization",
      "headers.cookie",
      "headers['x-api-key']",

      "config.headers.authorization",
      "config.headers.cookie",
    ],
    censor: "[REDACTED]",
  },

  formatters: {
    level(label, number) {
      return {
        level: number,
        severity: label.toUpperCase(),
      };
    },
  },
});

export type AppLogger = typeof logger;
