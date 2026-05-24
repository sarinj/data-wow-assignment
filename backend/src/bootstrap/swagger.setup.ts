import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configureSwagger(app: INestApplication, apiPrefix: string): void {
  const config = new DocumentBuilder()
    .setTitle('Data Wow Concert Tickets API')
    .setDescription(
      'Backend API for JWT authentication, role-based concert management, and concurrency-safe reservations.',
    )
    .setVersion('0.1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the JWT access token from /auth/login or /auth/register.',
      },
      'JWT',
    )
    .addTag('Auth')
    .addTag('Concerts')
    .addTag('Admin Concerts')
    .addTag('Reservations')
    .addTag('Admin Reservations')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
