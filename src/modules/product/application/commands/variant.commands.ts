import { VariantImageUploadInput } from "@/shared/types/image-upload-input.interface";

export interface CreateVariantCommand extends VariantImageUploadInput {
    sku: string;
    productId: string;
    attributeValueIds: string[];
    priceOverride?: number;
    stock?: number;
    isActive?: boolean;
}

export interface UpdateVariantCommand extends VariantImageUploadInput {
    sku?: string;
    attributeValueIds?: string[];
    priceOverride?: number;
    stock?: number;
    isActive?: boolean;
}
