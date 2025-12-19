import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { access } from 'fs';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  const fileUrl = join(process.cwd(), 'uploads');
  app.useStaticAssets(fileUrl, {
    prefix: '/uploads/',
  });
  app.use(cookieParser());
  const config = new DocumentBuilder()
    .setTitle('Kinolar.uz API')
    .setDescription('Professional kinolar platformasi backend API')
    .setVersion('1.0')
    .addApiKey({
      type: 'apiKey',
      name: 'access_token',
      in: 'cookie',
    },
    'cookie-auth'
  )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  app.enableCors({
  origin: 'http://localhost:3000', // Front-end manzili
  credentials: true, // Cookie o'tishi uchun shart!
});

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
