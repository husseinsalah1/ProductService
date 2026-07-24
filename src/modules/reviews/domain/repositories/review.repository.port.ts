import { Review } from '../../entities/review.entity';

export const TYPEORM_REVIEW_REPOSITORY = 'TYPEORM_REVIEW_REPOSITORY';

export interface ProductRatingSummary {
    productId: string;
    average: number;
    count: number;
}

export interface IReviewRepository {
    create(review: Partial<Review>): Review;
    save(review: Partial<Review>): Promise<Review>;
    findById(id: string): Promise<Review | null>;
    findByProductId(productId: string): Promise<Review[]>;
    findByProductAndUser(productId: string, userId: string): Promise<Review | null>;
    getRatingSummaries(productIds: string[]): Promise<ProductRatingSummary[]>;
    remove(review: Review): Promise<Review>;
}
