import { Module } from '@nestjs/common';
import { GalleryImageService } from '@/shared/services/gallery-image.service';
import { CloudinaryProvider } from './cloudinary.provider';
import { CloudinaryService } from './cloudinary.service';

@Module({
    providers: [CloudinaryProvider, CloudinaryService, GalleryImageService],
    exports: [CloudinaryService, GalleryImageService],
})
export class CloudinaryModule { }
