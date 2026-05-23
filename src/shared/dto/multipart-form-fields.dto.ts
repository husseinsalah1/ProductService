import { Allow } from 'class-validator';

/**
 * Multer file fields parsed into @Body() by multipart requests.
 * Actual files are read via @UploadedFiles(); these properties are only whitelisted for validation.
 */
export class MultipartGalleryFormFields {
    @Allow()
    image?: unknown;

    @Allow()
    images?: unknown;
}

export class MultipartVariantImageFormField {
    @Allow()
    image?: unknown;
}
