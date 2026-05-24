import * as Joi from 'joi';
import ms, { type StringValue } from 'ms';

function validateJwtExpiresIn(value: string, helpers: Joi.CustomHelpers) {
  if (!ms(value as StringValue)) {
    return helpers.error('any.invalid');
  }

  return value;
}

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3001),
  API_PREFIX: Joi.string().default('api'),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_MIGRATIONS_RUN: Joi.boolean().truthy('true').falsy('false').default(false),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().custom(validateJwtExpiresIn).default('15m'),
});
