import "server-only";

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
