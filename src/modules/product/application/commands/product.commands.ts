import { CreateVariantDto } from "../../dto/create-variant.dto";
import { ImageUploadInput } from "@/shared/types/image-upload-input.interface";

export interface CreateProductCommand extends ImageUploadInput {
    name: string;
    slug?: string;
    description: string;
    basePrice: number;
    categoryId: string;
    supplierId: string;
    isActive?: boolean;
    attributeIds?: string[];
    variants: CreateVariantDto[];
}

export interface UpdateProductCommand extends ImageUploadInput {
    name?: string;
    slug?: string;
    description?: string;
    basePrice?: number;
    categoryId?: string;
    isActive?: boolean;
    attributeIds?: string[];
    variants?: CreateVariantDto[];
}
