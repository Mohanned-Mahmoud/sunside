/**
 * Minimal console-based logger for the serverless functions.
 * The Express version used pino, but Vercel serverless functions are
 * short-lived so a plain console wrapper avoids bundling a heavier logger.
 */
export const logger = {
  info: (...args: unknown[]) => console.log(...args),
  error: (...args: unknown[]) => console.error(...args),
  warn: (...args: unknown[]) => console.warn(...args),
};
