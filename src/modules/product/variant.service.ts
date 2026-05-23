import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { CreateVariantCommand, UpdateVariantCommand } from "./application/commands/variant.commands";
import { IVariantRepository, TYPEORM_VARIANT_REPOSITORY } from "./domain/repositories/variant.repository.port";
import { IProductRepository, TYPEORM_PRODUCT_REPOSITORY } from "./domain/repositories/product.repository.port";
import { Variant } from "./entities/variant.entity";
import { VariantMapper } from "./application/mappers/variant.mapper";
import { AttributeService } from "./attribute.service";
import { GalleryImageService } from "@/shared/services/gallery-image.service";

@Injectable()
export class VariantService {
    constructor(
        @Inject(TYPEORM_VARIANT_REPOSITORY)
        private readonly variantRepository: IVariantRepository,
        @Inject(TYPEORM_PRODUCT_REPOSITORY)
        private readonly productRepository: IProductRepository,
        private readonly attributeService: AttributeService,
        private readonly galleryImageService: GalleryImageService,
    ) { }

    async create(command: CreateVariantCommand): Promise<Variant> {
        const product = await this.productRepository.findById(command.productId);
        if (!product) {
            throw new NotFoundException(`Product with id ${command.productId} not found`);
        }

        const attributeIds = product.attributes?.map((attribute) => attribute.id) ?? [];
        if (!attributeIds.length) {
            throw new BadRequestException('Product has no attributes configured for variants');
        }

        await this.attributeService.validateVariantAttributeValues(attributeIds, [{
            attributeValueIds: command.attributeValueIds,
        }]);

        const variant = this.variantRepository.create({
            sku: command.sku,
            productId: command.productId,
            attributeValues: VariantMapper.toAttributeValueRefs(command.attributeValueIds),
            priceOverride: command.priceOverride,
            stock: command.stock ?? 0,
            isActive: command.isActive ?? true,
        });

        if (command.image) {
            variant.image = await this.galleryImageService.uploadNewImage(command.image);
        }

        return this.variantRepository.save(variant);
    }

    async findAll(): Promise<Variant[]> {
        return this.variantRepository.findAll();
    }

    async findOne(id: string): Promise<Variant> {
        const variant = await this.variantRepository.findById(id);
        if (!variant) {
            throw new NotFoundException(`Variant with id ${id} not found`);
        }

        return variant;
    }

    async update(id: string, command: UpdateVariantCommand): Promise<Variant> {
        const variant = await this.findOne(id);
        const product = await this.productRepository.findById(variant.productId);
        if (!product) {
            throw new NotFoundException(`Product with id ${variant.productId} not found`);
        }

        if (command.attributeValueIds?.length) {
            const attributeIds = product.attributes?.map((attribute) => attribute.id) ?? [];
            await this.attributeService.validateVariantAttributeValues(attributeIds, [{
                attributeValueIds: command.attributeValueIds,
            }]);
        }

        const updated = this.variantRepository.create({
            ...variant,
            sku: command.sku ?? variant.sku,
            priceOverride: command.priceOverride ?? variant.priceOverride,
            stock: command.stock ?? variant.stock,
            isActive: command.isActive ?? variant.isActive,
            attributeValues: command.attributeValueIds
                ? VariantMapper.toAttributeValueRefs(command.attributeValueIds)
                : variant.attributeValues,
            id: variant.id,
        });

        if (command.removeImage && updated.image) {
            await this.galleryImageService.deleteAsset(updated.image);
            updated.image = null;
        }

        if (command.image) {
            updated.image = await this.galleryImageService.replaceSingleImage(
                updated.image,
                command.image,
            );
        }

        return this.variantRepository.save(updated);
    }

    async remove(id: string): Promise<Variant> {
        const variant = await this.findOne(id);
        if (variant.image) {
            await this.galleryImageService.deleteAsset(variant.image);
        }
        return this.variantRepository.remove(variant);
    }

}
