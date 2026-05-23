import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Matches, Min, ValidateNested } from "class-validator";
import { Transform, Type } from "class-transformer";
import { MultipartGalleryFormFields } from "@/shared/dto/multipart-form-fields.dto";
import { parseFormBoolean, parseFormJson, parseFormNumber } from "@/shared/transformers/form-data.transformer";
import { CreateVariantDto } from "./create-variant.dto";

export class UpdateProductDto extends MultipartGalleryFormFields {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: 'slug must be lowercase letters, numbers, and hyphens only',
    })
    slug?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @Transform(({ value }) => parseFormNumber(value))
    @IsNumber()
    @Min(0)
    basePrice?: number;

    @IsOptional()
    @IsString()
    categoryId?: string;

    @IsOptional()
    @Transform(({ value }) => parseFormBoolean(value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @Transform(({ value }) => parseFormJson<string[]>(value))
    @IsArray()
    @IsUUID('4', { each: true })
    attributeIds?: string[];

    @IsOptional()
    @Transform(({ value }) => parseFormJson<CreateVariantDto[]>(value))
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateVariantDto)
    variants?: CreateVariantDto[];

    @IsOptional()
    @Transform(({ value }) => parseFormJson<string[]>(value))
    @IsArray()
    @IsString({ each: true })
    removeImagePublicIds?: string[];
}
