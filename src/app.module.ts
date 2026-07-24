import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductModule } from './modules/product/product.module';
import { CategoryModule } from './modules/category/category.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import databaseConfig from './configs/database.config';
import { validateEnv } from './configs/env.validation';
import { typeORMConfig } from './configs/typeorm.config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './shared/interceptors/logger.interceptors';
import { TransformInterceptor } from './shared/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './shared/filters/exception.filter';
import { PassportModule } from '@nestjs/passport';
import { JwtAuthGuard } from './shared/guards/jwt.guard';
import { PermissionsGuard } from './shared/guards/permissions.guard';
import { JwtStrategy } from './shared/strategies/jwt.strategy';
import cloudinaryConfig from './configs/cloudinary.config';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, cloudinaryConfig],
      validate: validateEnv,
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    TypeOrmModule.forRootAsync(typeORMConfig),
    CloudinaryModule,
    CategoryModule,
    ProductModule,
    ReviewsModule,
  ],
  controllers: [HealthController],
  providers: [
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter
    }
  ],
})
export class AppModule { }
