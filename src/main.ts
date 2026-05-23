import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { AppLogger } from '@/shared/logger';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { formatValidationErrors } from '@/shared/errors/utils/validation-error.util';
import { CloudinaryService } from '@/cloudinary/cloudinary.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new AppLogger("NestApplication");
  const cloudinaryLogger = new AppLogger('CloudinaryConnection');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (validationErrors) => {
        return new BadRequestException({
          message: 'Validation failed',
          errors: formatValidationErrors(validationErrors),
        });
      },
    }),
  );

  try {
    await app.get(CloudinaryService).verifyConnection();
    cloudinaryLogger.log('Cloudinary connected successfully');
  } catch (error) {
    cloudinaryLogger.error('Cloudinary connection failed');
    throw error;
  }

  const port = process.env.PORT || 8001;
  await app.listen(port, '0.0.0.0');

  logger.log(`Product Service is running on port ${port}`)
}

bootstrap();
