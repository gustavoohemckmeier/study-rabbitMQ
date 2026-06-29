import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);

  app.enableCors({
    origin: true,
    credentials: false,
  });

  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Backend listening on http://localhost:${port}`);
}

bootstrap();

