/// <reference types="multer" />

import { BadRequestException } from '@nestjs/common';
import { ImageFilePipe, ImageFilesPipe } from '../pipes/image-file.pipe';
import {
    MULTIPART_GALLERY_IMAGES_FIELD,
    MULTIPART_MAIN_IMAGE_FIELD,
    MULTIPART_VARIANT_IMAGES_FIELD_PREFIX,
} from '../constants/multipart-image-fields.constant';

const VARIANT_IMAGE_FIELD_PATTERN = new RegExp(
    `^${MULTIPART_VARIANT_IMAGES_FIELD_PREFIX}\\[(\\d+)\\]$`,
);

export interface MultipartImages {
    mainImage?: Express.Multer.File;
    galleryImages?: Express.Multer.File[];
    variantImages?: (Express.Multer.File | undefined)[];
}

export type MultipartImageFiles = {
    [MULTIPART_MAIN_IMAGE_FIELD]?: Express.Multer.File[];
    [MULTIPART_GALLERY_IMAGES_FIELD]?: Express.Multer.File[];
};

export type ProductMultipartImageFiles = MultipartImageFiles &
    Record<string, Express.Multer.File[] | undefined>;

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

export function extractIndexedVariantImages(
    files?: Record<string, Express.Multer.File[] | undefined>,
): (Express.Multer.File | undefined)[] | undefined {
    const imageFilePipe = new ImageFilePipe();
    const byIndex = new Map<number, Express.Multer.File>();

    for (const [key, value] of Object.entries(files ?? {})) {
        const match = key.match(VARIANT_IMAGE_FIELD_PATTERN);
        if (!match?.[1] || !value?.[0]) {
            continue;
        }

        const index = Number(match[1]);
        if (byIndex.has(index)) {
            throw new BadRequestException(
                `Duplicate variant image field ${MULTIPART_VARIANT_IMAGES_FIELD_PREFIX}[${index}]`,
            );
        }

        byIndex.set(index, imageFilePipe.transform(value[0]));
    }

    if (!byIndex.size) {
        return undefined;
    }

    const maxIndex = Math.max(...byIndex.keys());
    const variantImages: (Express.Multer.File | undefined)[] = new Array(maxIndex + 1);

    for (const [index, file] of byIndex) {
        variantImages[index] = file;
    }

    return variantImages;
}

export function extractProductMultipartImages(
    files?: ProductMultipartImageFiles,
): MultipartImages {
    return {
        ...extractMultipartImages(files),
        variantImages: extractIndexedVariantImages(files),
    };
}

export function extractVariantImage(
    files?: { image?: Express.Multer.File[] },
): Express.Multer.File | undefined {
    const image = files?.image?.[0];
    return image ? new ImageFilePipe().transform(image) : undefined;
}
