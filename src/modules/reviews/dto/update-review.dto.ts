import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class UpdateReviewDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(5)
    rate?: number;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(2000)
    comment?: string;
}
