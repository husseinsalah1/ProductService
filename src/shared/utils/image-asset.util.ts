import { UploadApiResponse } from 'cloudinary';
import { ImageAsset } from '../types/image-asset.interface';

export function toImageAsset(result: UploadApiResponse): ImageAsset {
    return {
        url: result.secure_url,
        publicId: result.public_id,
    };
}

export function collectImageAssets(
    mainImage: ImageAsset | null | undefined,
    images: ImageAsset[] | null | undefined,
): ImageAsset[] {
    const assets: ImageAsset[] = [];
    if (mainImage) {
        assets.push(mainImage);
    }
    if (images?.length) {
        assets.push(...images);
    }
    return assets;
}
