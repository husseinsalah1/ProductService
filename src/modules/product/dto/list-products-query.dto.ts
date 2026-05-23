import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/shared/dto/pagination-query.dto';
import { parseFormBoolean } from '@/shared/transformers/form-data.transformer';

export class ListProductsQueryDto extends PaginationQueryDto {
    @IsOptional()
    @IsUUID()
    categoryId?: string;

    @IsOptional()
    @Transform(({ value }) => parseFormBoolean(value))
    @IsBoolean()
    isActive?: boolean;
}
