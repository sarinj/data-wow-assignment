import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { configureApp, getAppPort } from './bootstrap/app.setup';
import { getLoggerLevels } from './bootstrap/logger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: getLoggerLevels(),
  });

  configureApp(app);

  await app.listen(getAppPort(app));
}

void bootstrap();
