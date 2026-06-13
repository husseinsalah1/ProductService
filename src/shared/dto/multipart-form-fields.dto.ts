import { Allow } from 'class-validator';
import {
    MAX_VARIANT_IMAGES,
    MULTIPART_VARIANT_IMAGES_FIELD_PREFIX,
} from '../constants/multipart-image-fields.constant';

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
    /** Optional variant image file on standalone variant create/update. */
    @Allow()
    image?: unknown;
}

function AllowIndexedVariantImageFields(max = MAX_VARIANT_IMAGES) {
    return function <T extends { new (...args: unknown[]): object }>(constructor: T) {
        for (let index = 0; index < max; index++) {
            Allow()(constructor.prototype, `${MULTIPART_VARIANT_IMAGES_FIELD_PREFIX}[${index}]`);
        }

        return constructor;
    };
}

/**
 * Variant image files on product create/update.
 * Use one indexed field per variant: `variantsImages[0]`, `variantsImages[1]`, ...
 *
 * @example
 * variants: [{"sku":"TEE-M-BLK",...},{"sku":"TEE-L-BLU",...}]
 * variantsImages[0]: (file) tee-m-blk.jpg
 * variantsImages[1]: (file) tee-l-blu.jpg
 */
@AllowIndexedVariantImageFields()
export class MultipartProductFormFields extends MultipartGalleryFormFields {
    /**
     * Whitelist nested body key produced when multipart parsers group
     * `variantsImages[0]`, `variantsImages[1]`, ... into one object.
     * Actual files are read from @UploadedFiles().
     */
    @Allow()
    variantsImages?: unknown;
}
