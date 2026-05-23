/// <reference types="multer" />

export interface ImageUploadInput {
    mainImage?: Express.Multer.File;
    galleryImages?: Express.Multer.File[];
    removeImagePublicIds?: string[];
}

export interface VariantImageUploadInput {
    image?: Express.Multer.File;
    removeImage?: boolean;
}
