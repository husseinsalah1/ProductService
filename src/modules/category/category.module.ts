import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { TYPEORM_CATEGORY_REPOSITORY } from './domain/repositories/category.repository.port';
import { TypeormCategoryRepository } from './infrastructure/repositories/typeorm-category.repository';
import { CloudinaryModule } from '@/cloudinary/cloudinary.module';

@Module({
    imports: [TypeOrmModule.forFeature([Category]), CloudinaryModule],
    controllers: [CategoryController],
    providers: [
        CategoryService,
        {
            provide: TYPEORM_CATEGORY_REPOSITORY,
            useClass: TypeormCategoryRepository,
        },
    ],
    exports: [CategoryService],
})
export class CategoryModule { }
