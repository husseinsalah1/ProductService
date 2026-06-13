import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Product } from "./entities/product.entity";
import { Variant } from "./entities/variant.entity";
import { IProductRepository, TYPEORM_PRODUCT_REPOSITORY } from "./domain/repositories/product.repository.port";
import { CreateProductCommand, UpdateProductCommand } from "./application/commands/product.commands";
import { VariantMapper } from "./application/mappers/variant.mapper";
import { AttributeService } from "./attribute.service";
import { resolveUniqueSlug, slugify } from "@/shared/utils/slug.util";
import { GalleryImageService } from "@/shared/services/gallery-image.service";
import { applyImagesOnCreate, applyImagesOnUpdate, applyVariantImagesOnCreate } from "@/shared/services/entity-images.helper";
import { collectImageAssets } from "@/shared/utils/image-asset.util";
import { ListProductsQueryDto } from "./dto/list-products-query.dto";
import { buildPaginationMeta, normalizePagination } from "@/shared/utils/pagination.util";
import { Meta } from "@/shared/interceptors/transform.interceptor";

@Injectable()
export class ProductService {
    constructor(
        @Inject(TYPEORM_PRODUCT_REPOSITORY)
        private readonly productRepository: IProductRepository,
        private readonly attributeService: AttributeService,
        private readonly galleryImageService: GalleryImageService,
    ) { }

    async create(command: CreateProductCommand): Promise<Product> {
        const variants = command.variants ?? [];
        const attributes = this.attributeService.validateVariantAttributes(
            command.attributeIds,
            variants,
        );

        if (command.attributeIds?.length) {
            await this.attributeService.validateVariantAttributeValues(
                command.attributeIds,
                variants,
            );
        }

        const slug = await this.resolveSlug(command.slug ?? command.name);

        const product = this.productRepository.create({
            name: command.name,
            slug,
            description: command.description,
            basePrice: command.basePrice,
            categoryId: command.categoryId,
            supplierId: command.supplierId,
            isActive: command.isActive ?? true,
            attributes,
            variants: variants.map((variant) => ({
                sku: variant.sku,
                attributeValues: VariantMapper.toAttributeValueRefs(variant.attributeValueIds),
                priceOverride: variant.priceOverride,
                stock: variant.stock ?? 0,
                isActive: true,
            } as Partial<Variant> as Variant)),
        });

        await applyImagesOnCreate(product, command, this.galleryImageService);
        await applyVariantImagesOnCreate(product, command.variantImages, this.galleryImageService);

        return this.productRepository.save(product);
    }

    async findAll(query: ListProductsQueryDto): Promise<{
        items: Product[];
        meta: Meta;
    }> {
        const { page, limit, skip } = normalizePagination(query.page, query.limit);
        const result = await this.productRepository.findPaginated({
            page,
            limit,
            skip,
            categoryId: query.categoryId,
            isActive: query.isActive ?? true,
        });

        return {
            items: result.items,
            meta: buildPaginationMeta(result.total, page, limit),
        };
    }

    async findMyProducts(supplierId: string): Promise<Product[]> {
        return this.productRepository.findBySupplierId(supplierId);
    }

    async findOne(id: string): Promise<Product> {
        const product = await this.productRepository.findById(id);
        if (!product) {
            throw new NotFoundException(`Product with id ${id} not found`);
        }

        return product;
    }

    async findBySlug(slug: string): Promise<Product> {
        const product = await this.productRepository.findBySlug(slug);
        if (!product) {
            throw new NotFoundException(`Product with slug ${slug} not found`);
        }

        return product;
    }

    async update(id: string, command: UpdateProductCommand): Promise<Product> {
        const product = await this.findOne(id);
        const variantsForValidation = command.variants ?? (product.variants ?? []).map((variant) => ({
            attributeValueIds: variant.attributeValues?.map((attributeValue) => attributeValue.id) ?? [],
        }));
        const attributeIds = command.attributeIds
            ?? product.attributes?.map((attribute) => attribute.id)
            ?? [];

        if (command.variants !== undefined || command.attributeIds !== undefined) {
            this.attributeService.validateVariantAttributes(attributeIds, variantsForValidation);

            if (attributeIds.length) {
                await this.attributeService.validateVariantAttributeValues(attributeIds, variantsForValidation);
            }
        }

        const slug = await this.resolveSlugForUpdate(product, command);

        const updated = this.productRepository.create({
            ...product,
            name: command.name ?? product.name,
            description: command.description ?? product.description,
            basePrice: command.basePrice ?? product.basePrice,
            categoryId: command.categoryId ?? product.categoryId,
            isActive: command.isActive ?? product.isActive,
            slug,
            attributes: command.attributeIds !== undefined
                ? attributeIds.map((attributeId) => ({ id: attributeId } as Product['attributes'][number]))
                : product.attributes,
            variants: command.variants
                ? command.variants.map((variant) => ({
                    sku: variant.sku,
                    attributeValues: VariantMapper.toAttributeValueRefs(variant.attributeValueIds),
                    priceOverride: variant.priceOverride,
                    stock: variant.stock ?? 0,
                    isActive: true,
                } as Partial<Variant> as Variant))
                : product.variants,
            id: product.id,
        });

        await applyImagesOnUpdate(updated, command, this.galleryImageService);
        await applyVariantImagesOnCreate(updated, command.variantImages, this.galleryImageService);

        return this.productRepository.save(updated);
    }

    async remove(id: string): Promise<Product> {
        const product = await this.findOne(id);
        await this.galleryImageService.deleteAssets(
            collectImageAssets(product.mainImage, product.images),
        );
        return this.productRepository.remove(product);
    }

    private async resolveSlug(base: string, excludeId?: string): Promise<string> {
        const normalized = slugify(base);
        if (!normalized) {
            throw new BadRequestException('Could not generate a valid slug');
        }

        return resolveUniqueSlug(normalized, (slug) =>
            this.productRepository.existsBySlug(slug, excludeId),
        );
    }

    private async resolveSlugForUpdate(
        product: Product,
        command: UpdateProductCommand,
    ): Promise<string> {
        if (command.slug !== undefined) {
            return this.resolveSlug(command.slug, product.id);
        }

        if (command.name !== undefined && command.name !== product.name) {
            return this.resolveSlug(command.name, product.id);
        }

        return product.slug;
    }
}
