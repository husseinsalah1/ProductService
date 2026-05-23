import { MultipartImages } from "@/shared/utils/multipart-images.util";
import { Category } from "../../entities/category.entity";
import { CreateCategoryDto } from "../../dto/create-category.dto";
import { UpdateCategoryDto } from "../../dto/update-category.dto";
import { CreateCategoryCommand, UpdateCategoryCommand } from "../commands/category.commands";

export class CategoryMapper {
    static toCreateCommand(
        dto: CreateCategoryDto,
        images?: MultipartImages,
    ): CreateCategoryCommand {
        return {
            name: dto.name,
            slug: dto.slug,
            description: dto.description,
            isActive: dto.isActive,
            mainImage: images?.mainImage,
            galleryImages: images?.galleryImages,
        };
    }

    static toUpdateCommand(
        dto: UpdateCategoryDto,
        images?: MultipartImages,
    ): UpdateCategoryCommand {
        return {
            name: dto.name,
            slug: dto.slug,
            description: dto.description,
            isActive: dto.isActive,
            removeImagePublicIds: dto.removeImagePublicIds,
            mainImage: images?.mainImage,
            galleryImages: images?.galleryImages,
        };
    }

    static toResponse(category: Category) {
        return {
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            isActive: category.isActive,
            mainImage: category.mainImage ?? null,
            images: category.images ?? [],
            createdAt: category.createdAt,
            updatedAt: category.updatedAt,
        };
    }
}
