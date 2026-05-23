/// <reference types="multer" />

import {
    BadRequestException,
    Inject,
    Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UploadApiResponse, v2 as Cloudinary } from 'cloudinary';
import { ImageAsset } from '@/shared/types/image-asset.interface';
import { toImageAsset } from '@/shared/utils/image-asset.util';
import { CLOUDINARY } from './cloudinary.provider';

@Injectable()
export class CloudinaryService {
    constructor(
        @Inject(CLOUDINARY)
        private readonly cloudinary: typeof Cloudinary,

        private readonly configService: ConfigService,
    ) { }

    async uploadImageAsset(file: Express.Multer.File): Promise<ImageAsset> {
        const result = await this.uploadImage(file);
        return toImageAsset(result);
    }

    async uploadImage(file: Express.Multer.File): Promise<UploadApiResponse> {
        if (!file) {
            throw new BadRequestException('File is required');
        }

        return new Promise((resolve, reject) => {
            const uploadStream = this.cloudinary.uploader.upload_stream(
                {
                    folder: this.configService.get<string>('cloudinary.folder'),
                    resource_type: 'image',
                },
                (error, result) => {
                    if (error) return reject(error);
                    if (!result) return reject(new BadRequestException('Upload failed'));

                    resolve(result);
                },
            );

            uploadStream.end(file.buffer);
        });
    }

    async deleteImage(publicId: string) {
        if (!publicId) {
            throw new BadRequestException('Public ID is required');
        }

        return this.cloudinary.uploader.destroy(publicId);
    }

    async verifyConnection(): Promise<void> {
        const cloudName = this.configService.get<string>('cloudinary.cloudName');
        const apiKey = this.configService.get<string>('cloudinary.apiKey');
        const apiSecret = this.configService.get<string>('cloudinary.apiSecret');

        if (!cloudName?.trim() || !apiKey?.trim() || !apiSecret?.trim()) {
            throw new Error('Cloudinary credentials are not configured');
        }

        const result = await this.cloudinary.api.ping();

        if (result?.status !== 'ok') {
            throw new Error('Cloudinary ping returned an unexpected response');
        }
    }
}