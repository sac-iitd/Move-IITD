import pino from 'pino';

/**
 * Structured JSON logger. Sensitive fields are redacted wherever they appear.
 * When `socket` (host:port) is set, output is streamed over TCP to that address
 * and nothing is written on this machine. Otherwise, when `destination` is set,
 * output is written to that file (directory created if needed); otherwise it
 * goes to stdout. Redaction applies in every case.
 */
export function createLogger(level: string, destination?: string, socket?: string) {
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
  if (socket) {
    const idx = socket.lastIndexOf(':');
    const address = socket.slice(0, idx);
    const port = Number(socket.slice(idx + 1));
    return pino(
      options,
      pino.transport({
        target: 'pino-socket',
        options: { address, port, mode: 'tcp', reconnect: true },
      }),
    );
  }
  if (!destination) return pino(options);
  return pino(
    options,
    pino.transport({ target: 'pino/file', options: { destination, mkdir: true } }),
  );
}

export type Logger = ReturnType<typeof createLogger>;
