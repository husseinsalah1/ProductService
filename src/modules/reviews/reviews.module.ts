import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductModule } from '@/modules/product/product.module';
import { Review } from './entities/review.entity';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { TYPEORM_REVIEW_REPOSITORY } from './domain/repositories/review.repository.port';
import { TypeormReviewRepository } from './infrastructure/repositories/typeorm-review.repository';

@Module({
    imports: [
        TypeOrmModule.forFeature([Review]),
        forwardRef(() => ProductModule),
    ],
    controllers: [ReviewsController],
    providers: [
        ReviewsService,
        {
            provide: TYPEORM_REVIEW_REPOSITORY,
            useClass: TypeormReviewRepository,
        },
    ],
    exports: [ReviewsService],
})
export class ReviewsModule { }
