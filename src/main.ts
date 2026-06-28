import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { TokenService } from './token/token.service';
import { FRONTEND_URL } from './url';
import cookieParser from 'cookie-parser';
import { AuthSocketAdapter } from './socket/socket.adapter';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import multer from 'multer';
import { join } from 'path';

async function bootstrap() {
const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  bufferLogs: true,
  rawBody: true,
});
  app.use(cookieParser());

  app.enableCors({
    origin: FRONTEND_URL, // Allow requests from the frontend URL
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        const firstError = errors[0];

        const firstMessage = Object.values(firstError.constraints || {})[0];

        return new BadRequestException({
          message: firstMessage,
        });
      },
    }),
  );

  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
  });
  const tokenService = app.get(TokenService);
  app.useWebSocketAdapter(new AuthSocketAdapter(app, tokenService));

  const port = process.env.PORT || 9090;

  await app.listen(port, '0.0.0.0');
  console.log(`Server running on  http://localhost:${port}`);
}
bootstrap();
