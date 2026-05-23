import { ArrayMinSize, IsArray, IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { MultipartVariantImageFormField } from '@/shared/dto/multipart-form-fields.dto';
import { parseFormBoolean, parseFormJson, parseFormNumber } from '@/shared/transformers/form-data.transformer';

export class UpdateVariantDto extends MultipartVariantImageFormField {
    @IsOptional()
    @IsString()
    sku?: string;

    @IsOptional()
    @Transform(({ value }) => parseFormJson<string[]>(value))
    @IsArray()
    @ArrayMinSize(1)
    @IsUUID('4', { each: true })
    attributeValueIds?: string[];

    @IsOptional()
    @Transform(({ value }) => parseFormNumber(value))
    @IsNumber()
    @Min(0)
    priceOverride?: number;

    @IsOptional()
    @Transform(({ value }) => parseFormNumber(value))
    @IsNumber()
    @Min(0)
    stock?: number;

    @IsOptional()
    @Transform(({ value }) => parseFormBoolean(value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @Transform(({ value }) => parseFormBoolean(value))
    @IsBoolean()
    removeImage?: boolean;
}
