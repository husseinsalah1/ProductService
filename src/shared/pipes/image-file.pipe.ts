import { BadRequestException, PipeTransform } from '@nestjs/common';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);

export class ImageFilePipe implements PipeTransform<Express.Multer.File, Express.Multer.File> {
    transform(file: Express.Multer.File): Express.Multer.File {
        if (!file) {
            throw new BadRequestException('Image file is required');
        }

        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            throw new BadRequestException(
                'Image must be JPEG, PNG, WebP, or GIF',
            );
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
            throw new BadRequestException('Image must be 5MB or smaller');
        }

        return file;
    }
}

export class ImageFilesPipe implements PipeTransform<Express.Multer.File[], Express.Multer.File[]> {
    private readonly imageFilePipe = new ImageFilePipe();

    transform(files: Express.Multer.File[]): Express.Multer.File[] {
        if (!files?.length) {
            throw new BadRequestException('At least one image file is required');
        }

        return files.map((file) => this.imageFilePipe.transform(file));
    }
}
