import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
} from '@nestjs/common';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Public } from '@/shared/decorators/public.decorator';
import type { AuthenticatedUser } from '@/shared/types/request-with-user';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ReviewMapper } from './application/mappers/review.mapper';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
    constructor(private readonly reviewsService: ReviewsService) { }

    private resolveUserId(user: AuthenticatedUser): string {
        const userId = user.userId ?? user.sub;
        if (!userId) {
            throw new BadRequestException('Token does not include user identity');
        }
        return userId;
    }

    @Post()
    async create(
        @Body() dto: CreateReviewDto,
        @CurrentUser() user: AuthenticatedUser,
    ) {
        const review = await this.reviewsService.create(
            ReviewMapper.toCreateCommand(dto, this.resolveUserId(user)),
        );
        return ReviewMapper.toResponse(review);
    }

    @Public()
    @Get('product/:productId')
    async findByProduct(@Param('productId') productId: string) {
        const reviews = await this.reviewsService.findByProductIdOrFail(productId);
        return reviews.map(ReviewMapper.toResponse);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateReviewDto,
        @CurrentUser() user: AuthenticatedUser,
    ) {
        const review = await this.reviewsService.update(
            id,
            this.resolveUserId(user),
            ReviewMapper.toUpdateCommand(dto),
        );
        return ReviewMapper.toResponse(review);
    }

    @Delete(':id')
    async remove(
        @Param('id') id: string,
        @CurrentUser() user: AuthenticatedUser,
    ) {
        const review = await this.reviewsService.remove(id, this.resolveUserId(user));
        return ReviewMapper.toResponse(review);
    }
}
