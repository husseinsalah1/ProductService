import { BadRequestException } from '@nestjs/common';
import { Category } from '@/modules/category/entities/category.entity';
import { Product } from '@/modules/product/entities/product.entity';
import { ImageUploadInput } from '../types/image-upload-input.interface';
import { GalleryImageService, MAX_GALLERY_IMAGES } from './gallery-image.service';

type ImageEntity = Pick<Product, 'mainImage' | 'images'> | Pick<Category, 'mainImage' | 'images'>;

export async function applyImagesOnCreate(
    entity: ImageEntity,
    input: Pick<ImageUploadInput, 'mainImage' | 'galleryImages'>,
    galleryImageService: GalleryImageService,
): Promise<void> {
    if (input.mainImage) {
        entity.mainImage = await galleryImageService.uploadNewImage(input.mainImage);
    }

    if (input.galleryImages?.length) {
        if (input.galleryImages.length > MAX_GALLERY_IMAGES) {
            throw new BadRequestException(
                `At most ${MAX_GALLERY_IMAGES} gallery images are allowed`,
            );
        }

        entity.images = await galleryImageService.uploadGalleryImages(input.galleryImages);
    }
}

export async function applyImagesOnUpdate(
    entity: ImageEntity,
    input: ImageUploadInput,
    galleryImageService: GalleryImageService,
): Promise<void> {
    if (input.removeImagePublicIds?.length) {
        for (const publicId of input.removeImagePublicIds) {
            await removeImageFromEntity(entity, publicId, galleryImageService);
        }
    }

    if (input.mainImage) {
        entity.mainImage = await galleryImageService.replaceMainImage(
            entity.mainImage,
            input.mainImage,
        );
    }

    if (input.galleryImages?.length) {
        const currentCount = entity.images?.length ?? 0;

        if (currentCount + input.galleryImages.length > MAX_GALLERY_IMAGES) {
            throw new BadRequestException(
                `At most ${MAX_GALLERY_IMAGES} gallery images are allowed`,
            );
        }

        const uploaded = await galleryImageService.uploadGalleryImages(input.galleryImages);
        entity.images = [...(entity.images ?? []), ...uploaded];
    }
}

async function removeImageFromEntity(
    entity: ImageEntity,
    publicId: string,
    galleryImageService: GalleryImageService,
): Promise<void> {
    if (entity.mainImage?.publicId === publicId) {
        await galleryImageService.deleteAsset(entity.mainImage);
        entity.mainImage = null;
        return;
    }

    const { images, removed } = galleryImageService.removeFromGallery(entity.images, publicId);
    await galleryImageService.deleteAsset(removed);
    entity.images = images;
}

export async function applyVariantImagesOnCreate(
    product: Pick<Product, 'variants'>,
    variantImages: (Express.Multer.File | undefined)[] | undefined,
    galleryImageService: GalleryImageService,
): Promise<void> {
    if (!variantImages?.length) {
        return;
    }

    const variants = product.variants ?? [];

    for (let index = 0; index < variantImages.length; index++) {
        const file = variantImages[index];

        if (index >= variants.length) {
            if (file) {
                throw new BadRequestException(
                    `variantsImages[${index}] was uploaded but only ${variants.length} variants were provided`,
                );
            }
            continue;
        }

        if (file) {
            variants[index].image = await galleryImageService.uploadNewImage(file);
        } else {
            variants[index].image = null;
        }
    }
}
