import { registerAs } from '@nestjs/config';
import ms, { type StringValue } from 'ms';

const DEFAULT_ACCESS_TOKEN_EXPIRES_IN: StringValue = '15m';

export const jwtConfig = registerAs('jwt', () => {
  const accessTokenExpiresIn = (
    process.env.JWT_EXPIRES_IN ?? DEFAULT_ACCESS_TOKEN_EXPIRES_IN
  ) as StringValue;

  return {
    secret: process.env.JWT_SECRET,
    accessTokenExpiresIn,
    accessTokenExpiresInSeconds: Math.floor(ms(accessTokenExpiresIn) / 1000),
  };
});
