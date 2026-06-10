import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    UploadedFiles,
    UseInterceptors,
} from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { MULTIPART_MAIN_IMAGE_FIELD } from "@/shared/constants/multipart-image-fields.constant";
import { extractVariantImage } from "@/shared/utils/multipart-images.util";
import { VariantMapper } from "./application/mappers/variant.mapper";
import { CreateVariantDto } from "./dto/create-variant.dto";
import { UpdateVariantDto } from "./dto/update-variant.dto";
import { VariantService } from "./variant.service";
import { Permissions } from "@/shared/decorators/permissions.decorator";
import { Public } from "@/shared/decorators/public.decorator";
import { PermissionKey } from "@/shared/enums/permission.enum";

@Controller('variants')
export class VariantController {
    constructor(
        private readonly variantService: VariantService,
    ) { }

    // @Permissions(PermissionKey.PRODUCTS_UPDATE)
    @Post(':productId')
    @UseInterceptors(FileFieldsInterceptor([
        { name: MULTIPART_MAIN_IMAGE_FIELD, maxCount: 1 },
    ]))
    async create(
        @Param('productId') productId: string,
        @Body() dto: CreateVariantDto,
        @UploadedFiles() files: { image?: Express.Multer.File[] },
    ) {
        const command = VariantMapper.toCreateCommand(
            dto,
            productId,
            extractVariantImage(files),
        );
        const variant = await this.variantService.create(command);
        return VariantMapper.toResponse(variant);
    }

    @Public()
    @Get()
    async findAll() {
        const variants = await this.variantService.findAll();
        return variants.map(VariantMapper.toResponse);
    }

    @Public()
    @Get(':id')
    async findOne(@Param('id') id: string) {
        const variant = await this.variantService.findOne(id);
        return VariantMapper.toResponse(variant);
    }

    // @Permissions(PermissionKey.PRODUCTS_UPDATE)
    @Patch(':id')
    @UseInterceptors(FileFieldsInterceptor([
        { name: MULTIPART_MAIN_IMAGE_FIELD, maxCount: 1 },
    ]))
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateVariantDto,
        @UploadedFiles() files: { image?: Express.Multer.File[] },
    ) {
        const command = VariantMapper.toUpdateCommand(
            dto,
            extractVariantImage(files),
        );
        const variant = await this.variantService.update(id, command);
        return VariantMapper.toResponse(variant);
    }

    // @Permissions(PermissionKey.PRODUCTS_DELETE)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        const variant = await this.variantService.remove(id);
        return VariantMapper.toResponse(variant);
    }
}
