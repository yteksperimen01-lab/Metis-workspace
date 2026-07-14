import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: process.env.METIS_WEB_ORIGIN ?? 'http://localhost:3000',
  });
  const port = Number(process.env.METIS_API_PORT ?? 4000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`METIS API listening on :${port}`);
}

void bootstrap();
