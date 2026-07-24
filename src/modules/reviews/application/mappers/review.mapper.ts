import { Review } from '../../entities/review.entity';
import { CreateReviewDto } from '../../dto/create-review.dto';
import { UpdateReviewDto } from '../../dto/update-review.dto';
import { CreateReviewCommand, UpdateReviewCommand } from '../commands/review.commands';
import { ProductRatingSummary } from '../../domain/repositories/review.repository.port';

export class ReviewMapper {
    static toCreateCommand(dto: CreateReviewDto, userId: string): CreateReviewCommand {
        return {
            productId: dto.productId,
            userId,
            rate: dto.rate,
            comment: dto.comment,
        };
    }

    static toUpdateCommand(dto: UpdateReviewDto): UpdateReviewCommand {
        return {
            rate: dto.rate,
            comment: dto.comment,
        };
    }

    static toResponse(review: Review) {
        return {
            id: review.id,
            productId: review.productId,
            userId: review.userId,
            rate: review.rate,
            comment: review.comment ?? null,
            createdAt: review.createdAt,
            updatedAt: review.updatedAt,
        };
    }

    static toRateSummary(summary?: ProductRatingSummary | null) {
        return {
            average: summary?.average ?? 0,
            count: summary?.count ?? 0,
        };
    }
}
