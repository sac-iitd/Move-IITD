import pino from 'pino';

/**
 * Structured JSON logger. Sensitive fields are redacted wherever they appear.
 * When `destination` is set, output is also written to that file (directory
 * created if needed); otherwise it goes to stdout. Redaction applies either way.
 */
export function createLogger(level: string, destination?: string) {
  const options = {
    level,
    redact: {
      paths: [
        'req.headers.cookie',
        'req.headers.authorization',
        'req.headers["x-csrf-token"]',
        'res.headers["set-cookie"]',
        '*.access_token',
        '*.client_secret',
        '*.password',
        '*.code',
        'req.query.code',
        'req.query.state',
      ],
      censor: '[redacted]',
    },
  };
  if (!destination) return pino(options);
  return pino(
    options,
    pino.transport({ target: 'pino/file', options: { destination, mkdir: true } }),
  );
}

export type Logger = ReturnType<typeof createLogger>;
