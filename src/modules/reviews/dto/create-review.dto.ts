import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateReviewDto {
    @IsUUID('4')
    productId: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(5)
    rate: number;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(2000)
    comment?: string;
}
