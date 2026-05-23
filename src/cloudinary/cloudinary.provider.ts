import { v2 as cloudinary } from 'cloudinary';
import { ConfigService } from '@nestjs/config';

export const CLOUDINARY = 'CLOUDINARY';

export const CloudinaryProvider = {
    provide: CLOUDINARY,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
        console.log({
            cloud_name: configService.get<string>('cloudinary.cloudName'),
            api_key: configService.get<string>('cloudinary.apiKey'),
            api_secret: configService.get<string>('cloudinary.apiSecret'),
            secure: true,
        })
        cloudinary.config({
            cloud_name: configService.get<string>('cloudinary.cloudName'),
            api_key: configService.get<string>('cloudinary.apiKey'),
            api_secret: configService.get<string>('cloudinary.apiSecret'),
            secure: true,
        });

        return cloudinary;
    },
};