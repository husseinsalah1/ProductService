import { IsArray, IsBoolean, IsOptional, IsString, Matches } from "class-validator";
import { Transform } from "class-transformer";
import { MultipartGalleryFormFields } from "@/shared/dto/multipart-form-fields.dto";
import { parseFormBoolean, parseFormJson } from "@/shared/transformers/form-data.transformer";

export class UpdateCategoryDto extends MultipartGalleryFormFields {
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
    @Transform(({ value }) => parseFormBoolean(value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @Transform(({ value }) => parseFormJson<string[]>(value))
    @IsArray()
    @IsString({ each: true })
    removeImagePublicIds?: string[];
}
