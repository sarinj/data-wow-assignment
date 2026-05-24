import {
  ClassSerializerInterceptor,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

import { HttpExceptionFilter } from '../common/filters/http-exception.filter';
import { HttpLoggingInterceptor } from '../common/interceptors/http-logging.interceptor';
import { configureSwagger } from './swagger.setup';

export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);
  const apiPrefix = config.get<string>('app.apiPrefix') ?? 'api';

  app.setGlobalPrefix(apiPrefix);
  app.enableCors();
  app.enableShutdownHooks();
  configureValidation(app);
  configureInterceptors(app);
  configureFilters(app);
  configureSwagger(app, apiPrefix);
}

export function getAppPort(app: INestApplication): number {
  return app.get(ConfigService).get<number>('app.port') ?? 3001;
}

function configureValidation(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
}

function configureInterceptors(app: INestApplication): void {
  app.useGlobalInterceptors(
    new HttpLoggingInterceptor(),
    new ClassSerializerInterceptor(app.get(Reflector)),
  );
}

function configureFilters(app: INestApplication): void {
  app.useGlobalFilters(new HttpExceptionFilter());
}
