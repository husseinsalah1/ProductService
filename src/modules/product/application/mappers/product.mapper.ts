import { MultipartImages } from "@/shared/utils/multipart-images.util";
import { Product } from "../../entities/product.entity";
import { CreateProductDto } from "../../dto/create-product.dto";
import { UpdateProductDto } from "../../dto/update-product.dto";
import { CreateProductCommand, UpdateProductCommand } from "../commands/product.commands";
import { VariantMapper } from "./variant.mapper";

export class ProductMapper {
    static toCreateCommand(
        dto: CreateProductDto,
        supplierId: string,
        images?: MultipartImages,
    ): CreateProductCommand {
        return {
            name: dto.name,
            slug: dto.slug,
            description: dto.description,
            basePrice: dto.basePrice,
            categoryId: dto.categoryId,
            supplierId,
            isActive: dto.isActive,
            attributeIds: dto.attributeIds,
            variants: dto.variants ?? [],
            mainImage: images?.mainImage,
            galleryImages: images?.galleryImages,
            variantImages: images?.variantImages,
        };
    }

    static toUpdateCommand(
        dto: UpdateProductDto,
        images?: MultipartImages,
    ): UpdateProductCommand {
        return {
            name: dto.name,
            slug: dto.slug,
            description: dto.description,
            basePrice: dto.basePrice,
            categoryId: dto.categoryId,
            isActive: dto.isActive,
            attributeIds: dto.attributeIds,
            variants: dto.variants,
            removeImagePublicIds: dto.removeImagePublicIds,
            mainImage: images?.mainImage,
            galleryImages: images?.galleryImages,
            variantImages: images?.variantImages,
        };
    }

    static toResponse(product: Product) {
        return {
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            basePrice: product.basePrice,
            categoryId: product.categoryId,
            supplierId: product.supplierId,
            isActive: product.isActive,
            mainImage: product.mainImage ?? null,
            images: product.images ?? [],
            variants: (product.variants ?? []).map(VariantMapper.toResponse),
            createdAt: product.createdAt,
            updatedAt: product.updatedAt,
        };
    }
}
