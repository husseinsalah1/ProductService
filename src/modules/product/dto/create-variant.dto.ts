import { ArrayMinSize, IsArray, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { MultipartVariantImageFormField } from '@/shared/dto/multipart-form-fields.dto';
import { parseFormJson, parseFormNumber } from '@/shared/transformers/form-data.transformer';

export class CreateVariantDto extends MultipartVariantImageFormField {
    @IsString()
    sku: string;

    @Transform(({ value }) => parseFormJson<string[]>(value) ?? value)
    @IsArray()
    @ArrayMinSize(1)
    @IsUUID('4', { each: true })
    attributeValueIds: string[];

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
}
