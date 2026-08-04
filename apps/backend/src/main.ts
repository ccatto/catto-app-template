// apps/backend/src/main.ts
// env.ts must be the FIRST import to load .env.local before any modules read process.env
import './env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true, // Required for Stripe webhook signature verification
  });
  app.useLogger(app.get(Logger));

  // Enable CORS.
  // CORS_ORIGIN is a COMMA-SEPARATED list — set it to every host the frontend is
  // served from (apex + www + any *.fly.dev). A single-origin allowlist is the
  // classic cause of a "Failed to fetch" once you add a custom domain, because
  // requests from the new host get blocked.
  const prodOrigins = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? prodOrigins.length
          ? prodOrigins
          : ['https://yourdomain.com']
        : ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true, // If you need to send cookies or auth headers
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id'],
  });

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  app.get(Logger).log(`Server running at http://localhost:${port}`);
}
bootstrap();
