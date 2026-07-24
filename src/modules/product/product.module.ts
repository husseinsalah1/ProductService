import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductService } from './product.service';
import { TypeormProductRepository } from './infrastructure/repositories/typeorm-product.repository';
import { TYPEORM_PRODUCT_REPOSITORY } from './domain/repositories/product.repository.port';
import { Attribute } from './entities/attribute.entity';
import { AttributeValue } from './entities/attribute-value.entity';
import { Variant } from './entities/variant.entity';
import { VariantService } from './variant.service';
import { TYPEORM_VARIANT_REPOSITORY } from './domain/repositories/variant.repository.port';
import { TypeormVariantRepository } from './infrastructure/repositories/typeorm-variant.repository';
import { ProductController } from './product.controller';
import { VariantController } from './variant.controller';
import { AttributeController } from './attribute.controller';
import { AttributeService } from './attribute.service';
import { CloudinaryModule } from '@/cloudinary/cloudinary.module';
import { ReviewsModule } from '@/modules/reviews/reviews.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Product, Variant, Attribute, AttributeValue]),
        CloudinaryModule,
        forwardRef(() => ReviewsModule),
    ],
    controllers: [ProductController, VariantController, AttributeController],
    providers: [
        ProductService,
        VariantService,
        AttributeService,
        {
            provide: TYPEORM_PRODUCT_REPOSITORY,
            useClass: TypeormProductRepository,
        },
        {
            provide: TYPEORM_VARIANT_REPOSITORY,
            useClass: TypeormVariantRepository,
        },
    ],
    exports: [ProductService, VariantService, AttributeService],
})
export class ProductModule { }
