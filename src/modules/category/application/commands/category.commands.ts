import { ImageUploadInput } from "@/shared/types/image-upload-input.interface";

export interface CreateCategoryCommand extends ImageUploadInput {
    name: string;
    slug?: string;
    description: string;
    isActive?: boolean;
}

export interface UpdateCategoryCommand extends ImageUploadInput {
    name?: string;
    slug?: string;
    description?: string;
    isActive?: boolean;
}
