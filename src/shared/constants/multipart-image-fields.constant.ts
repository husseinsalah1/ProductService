import { MAX_GALLERY_IMAGES } from '../services/gallery-image.service';

export const MULTIPART_MAIN_IMAGE_FIELD = 'image';
export const MULTIPART_GALLERY_IMAGES_FIELD = 'images';

export const MULTIPART_IMAGE_FILE_FIELDS = [
    { name: MULTIPART_MAIN_IMAGE_FIELD, maxCount: 1 },
    { name: MULTIPART_GALLERY_IMAGES_FIELD, maxCount: MAX_GALLERY_IMAGES },
] as const;
