import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Review } from '../../entities/review.entity';
import {
    IReviewRepository,
    ProductRatingSummary,
} from '../../domain/repositories/review.repository.port';

@Injectable()
export class TypeormReviewRepository implements IReviewRepository {
    constructor(
        @InjectRepository(Review)
        private readonly reviewRepository: Repository<Review>,
    ) { }

    create(review: Partial<Review>): Review {
        return this.reviewRepository.create(review);
    }

    async save(review: Partial<Review>): Promise<Review> {
        return this.reviewRepository.save(review);
    }

    async findById(id: string): Promise<Review | null> {
        return this.reviewRepository.findOne({ where: { id } });
    }

    async findByProductId(productId: string): Promise<Review[]> {
        return this.reviewRepository.find({
            where: { productId },
            order: { createdAt: 'DESC' },
        });
    }

    async findByProductAndUser(productId: string, userId: string): Promise<Review | null> {
        return this.reviewRepository.findOne({
            where: { productId, userId },
        });
    }

    async getRatingSummaries(productIds: string[]): Promise<ProductRatingSummary[]> {
        if (!productIds.length) {
            return [];
        }

        const rows = await this.reviewRepository
            .createQueryBuilder('review')
            .select('review.productId', 'productId')
            .addSelect('AVG(review.rate)', 'average')
            .addSelect('COUNT(review.id)', 'count')
            .where({ productId: In(productIds) })
            .groupBy('review.productId')
            .getRawMany<{ productId: string; average: string; count: string }>();

        return rows.map((row) => ({
            productId: row.productId,
            average: Math.round(Number(row.average) * 10) / 10,
            count: Number(row.count),
        }));
    }

    async remove(review: Review): Promise<Review> {
        return this.reviewRepository.remove(review);
    }
}
