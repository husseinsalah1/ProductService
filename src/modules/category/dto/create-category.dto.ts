import { IsBoolean, IsOptional, IsString, Matches } from "class-validator";
import { Transform } from "class-transformer";
import { MultipartGalleryFormFields } from "@/shared/dto/multipart-form-fields.dto";
import { parseFormBoolean } from "@/shared/transformers/form-data.transformer";

export class CreateCategoryDto extends MultipartGalleryFormFields {
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: 'slug must be lowercase letters, numbers, and hyphens only',
    })
    slug?: string;

    @IsString()
    description: string;

    @IsOptional()
    @Transform(({ value }) => parseFormBoolean(value))
    @IsBoolean()
    isActive?: boolean;
}
