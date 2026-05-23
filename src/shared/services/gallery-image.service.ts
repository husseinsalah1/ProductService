import { Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from '@/cloudinary/cloudinary.service';
import { ImageAsset } from '../types/image-asset.interface';

export const MAX_GALLERY_IMAGES = 10;

@Injectable()
export class GalleryImageService {
    constructor(private readonly cloudinaryService: CloudinaryService) { }

    async replaceMainImage(
        currentMain: ImageAsset | null | undefined,
        file: Express.Multer.File,
    ): Promise<ImageAsset> {
        const asset = await this.cloudinaryService.uploadImageAsset(file);

        if (currentMain) {
            await this.cloudinaryService.deleteImage(currentMain.publicId);
        }

        return asset;
    }

    async uploadNewImage(file: Express.Multer.File): Promise<ImageAsset> {
        return this.cloudinaryService.uploadImageAsset(file);
    }

    async uploadGalleryImages(files: Express.Multer.File[]): Promise<ImageAsset[]> {
        return Promise.all(files.map((file) => this.cloudinaryService.uploadImageAsset(file)));
    }

    async replaceSingleImage(
        current: ImageAsset | null | undefined,
        file: Express.Multer.File,
    ): Promise<ImageAsset> {
        return this.replaceMainImage(current, file);
    }

    removeFromGallery(
        images: ImageAsset[] | null | undefined,
        publicId: string,
    ): { images: ImageAsset[]; removed: ImageAsset } {
        const gallery = images ?? [];
        const removed = gallery.find((image) => image.publicId === publicId);

        if (!removed) {
            throw new NotFoundException(`Image with publicId ${publicId} not found in gallery`);
        }

        return {
            images: gallery.filter((image) => image.publicId !== publicId),
            removed,
        };
    }

    async deleteAsset(asset: ImageAsset): Promise<void> {
        await this.cloudinaryService.deleteImage(asset.publicId);
    }

    async deleteAssets(assets: ImageAsset[]): Promise<void> {
        await Promise.all(assets.map((asset) => this.deleteAsset(asset)));
    }
}
