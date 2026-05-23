/// <reference types="multer" />

import { ImageFilePipe, ImageFilesPipe } from '../pipes/image-file.pipe';
import {
    MULTIPART_GALLERY_IMAGES_FIELD,
    MULTIPART_MAIN_IMAGE_FIELD,
} from '../constants/multipart-image-fields.constant';

export interface MultipartImages {
    mainImage?: Express.Multer.File;
    galleryImages?: Express.Multer.File[];
}

export type MultipartImageFiles = {
    [MULTIPART_MAIN_IMAGE_FIELD]?: Express.Multer.File[];
    [MULTIPART_GALLERY_IMAGES_FIELD]?: Express.Multer.File[];
};

export function extractMultipartImages(files?: MultipartImageFiles): MultipartImages {
    const mainImage = files?.[MULTIPART_MAIN_IMAGE_FIELD]?.[0];
    const galleryImages = files?.[MULTIPART_GALLERY_IMAGES_FIELD];

    const imageFilePipe = new ImageFilePipe();
    const imageFilesPipe = new ImageFilesPipe();

    return {
        mainImage: mainImage ? imageFilePipe.transform(mainImage) : undefined,
        galleryImages: galleryImages?.length
            ? imageFilesPipe.transform(galleryImages)
            : undefined,
    };
}

export function extractVariantImage(
    files?: { image?: Express.Multer.File[] },
): Express.Multer.File | undefined {
    const image = files?.image?.[0];
    return image ? new ImageFilePipe().transform(image) : undefined;
}
