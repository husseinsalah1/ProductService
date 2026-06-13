import { MAX_GALLERY_IMAGES } from '../services/gallery-image.service';

export const MULTIPART_MAIN_IMAGE_FIELD = 'image';
export const MULTIPART_GALLERY_IMAGES_FIELD = 'images';
export const MULTIPART_VARIANT_IMAGES_FIELD_PREFIX = 'variantsImages';
export const MAX_VARIANT_IMAGES = 50;

export const variantImageFieldName = (index: number): string =>
    `${MULTIPART_VARIANT_IMAGES_FIELD_PREFIX}[${index}]`;

export const MULTIPART_IMAGE_FILE_FIELDS = [
    { name: MULTIPART_MAIN_IMAGE_FIELD, maxCount: 1 },
    { name: MULTIPART_GALLERY_IMAGES_FIELD, maxCount: MAX_GALLERY_IMAGES },
] as const;

export const MULTIPART_VARIANT_IMAGE_FILE_FIELDS = Array.from(
    { length: MAX_VARIANT_IMAGES },
    (_, index) => ({ name: variantImageFieldName(index), maxCount: 1 }),
);

export const MULTIPART_PRODUCT_FILE_FIELDS = [
    ...MULTIPART_IMAGE_FILE_FIELDS,
    ...MULTIPART_VARIANT_IMAGE_FILE_FIELDS,
] as const;
