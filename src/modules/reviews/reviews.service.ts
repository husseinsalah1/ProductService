import {
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException,
    forwardRef,
} from '@nestjs/common';
import { ProductService } from '@/modules/product/product.service';
import { Review } from './entities/review.entity';
import {
    CreateReviewCommand,
    UpdateReviewCommand,
} from './application/commands/review.commands';
import {
    IReviewRepository,
    ProductRatingSummary,
    TYPEORM_REVIEW_REPOSITORY,
} from './domain/repositories/review.repository.port';

@Injectable()
export class ReviewsService {
    constructor(
        @Inject(TYPEORM_REVIEW_REPOSITORY)
        private readonly reviewRepository: IReviewRepository,
        @Inject(forwardRef(() => ProductService))
        private readonly productService: ProductService,
    ) { }

    async create(command: CreateReviewCommand): Promise<Review> {
        await this.productService.findOne(command.productId);

        const existing = await this.reviewRepository.findByProductAndUser(
            command.productId,
            command.userId,
        );
        if (existing) {
            throw new ConflictException('You have already reviewed this product');
        }

        const review = this.reviewRepository.create({
            productId: command.productId,
            userId: command.userId,
            rate: command.rate,
            comment: command.comment?.trim() || null,
        });

        return this.reviewRepository.save(review);
    }

    async findByProductId(productId: string): Promise<Review[]> {
        return this.reviewRepository.findByProductId(productId);
    }

    async findByProductIdOrFail(productId: string): Promise<Review[]> {
        await this.productService.findOne(productId);
        return this.findByProductId(productId);
    }

    async getRatingSummaries(productIds: string[]): Promise<Map<string, ProductRatingSummary>> {
        const summaries = await this.reviewRepository.getRatingSummaries(productIds);
        return new Map(summaries.map((summary) => [summary.productId, summary]));
    }

    async getRatingSummary(productId: string): Promise<ProductRatingSummary | null> {
        const summaries = await this.reviewRepository.getRatingSummaries([productId]);
        return summaries[0] ?? null;
    }

    async update(id: string, userId: string, command: UpdateReviewCommand): Promise<Review> {
        const review = await this.findOwnedReview(id, userId);

        if (command.rate !== undefined) {
            review.rate = command.rate;
        }

        if (command.comment !== undefined) {
            review.comment = command.comment.trim() || null;
        }

        return this.reviewRepository.save(review);
    }

    async remove(id: string, userId: string): Promise<Review> {
        const review = await this.findOwnedReview(id, userId);
        return this.reviewRepository.remove(review);
    }

    private async findOwnedReview(id: string, userId: string): Promise<Review> {
        const review = await this.reviewRepository.findById(id);
        if (!review) {
            throw new NotFoundException(`Review with id ${id} not found`);
        }

        if (review.userId !== userId) {
            throw new ForbiddenException('You can only modify your own reviews');
        }

        return review;
    }
}
