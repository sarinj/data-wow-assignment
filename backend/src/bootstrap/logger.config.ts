import { LogLevel } from '@nestjs/common';

export function getLoggerLevels(nodeEnv = process.env.NODE_ENV): LogLevel[] {
  if (nodeEnv === 'production') {
    return ['error', 'warn', 'log'];
  }

  return ['error', 'warn', 'log', 'debug', 'verbose'];
}
