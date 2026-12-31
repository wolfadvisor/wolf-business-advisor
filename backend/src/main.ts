import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CustomLogger } from './resources/custom.module.service';
import { LogLevel } from './resources/enum/log-level.enum';
import { ValidationPipe } from '@nestjs/common';
import { useContainer } from 'class-validator';
// import { LoggerMiddleware } from './middlewares/logger.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  useContainer(app.select(AppModule), {
    fallbackOnErrors: true,
  });

  app.setGlobalPrefix('api');

  // app.use(app.get(LoggerMiddleware));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('WolfBusinessAdvisor API')
    .setDescription(
      'API para gerenciamento de commodities, empresas, clientes, contratos, pagamentos e operações comerciais da Wolf Business Advisor.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Informe o JWT Token',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    useGlobalPrefix: true,
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = Number(process.env.PORT ?? 3000);

  await app.listen(port, '0.0.0.0');

  const logger = app.get(CustomLogger);

  await logger.registrar(
    LogLevel.INFO,
    'Bootstrap',
    'SERVER_STARTED',
    `Wolf API executando em http://localhost:${port}/api`,
  );
  await logger.registrar(
    LogLevel.INFO,
    'Bootstrap',
    'SWAGGER_STARTED',
    `Swagger disponível em http://localhost:${port}/api/docs`,
  );
}

void bootstrap();
