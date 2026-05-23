import { Injectable } from "@nestjs/common";
import { IProductRepository, ProductListFilters } from "../../domain/repositories/product.repository.port";
import { Product } from "../../entities/product.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from "typeorm";

@Injectable()
export class TypeormProductRepository implements IProductRepository {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    create(product: Product): Product {
        return this.productRepository.create(product);
    }

    async save(product: Product): Promise<Product> {
        return this.productRepository.save(product);
    }

    private readonly listRelations = [
        'variants',
        'variants.attributeValues',
        'variants.attributeValues.attribute',
        'attributes',
        'attributes.values',
    ] as const;

    async findPaginated(filters: ProductListFilters) {
        const where: Record<string, unknown> = {};

        if (filters.categoryId) {
            where.categoryId = filters.categoryId;
        }

        if (filters.isActive !== undefined) {
            where.isActive = filters.isActive;
        }

        if (filters.supplierId) {
            where.supplierId = filters.supplierId;
        }

        const [items, total] = await this.productRepository.findAndCount({
            where,
            relations: [...this.listRelations],
            skip: filters.skip,
            take: filters.limit,
            order: { createdAt: 'DESC' },
        });

        return { items, total };
    }

    async findBySupplierId(supplierId: string): Promise<Product[]> {
        return this.productRepository.find({
            where: { supplierId },
            relations: ['variants', 'variants.attributeValues', 'variants.attributeValues.attribute', 'attributes', 'attributes.values'],
        });
    }

    async findById(id: string): Promise<Product | null> {
        return this.productRepository.findOne({
            where: { id },
            relations: ['variants', 'variants.attributeValues', 'variants.attributeValues.attribute', 'attributes', 'attributes.values'],
        });
    }

    async findBySlug(slug: string): Promise<Product | null> {
        return this.productRepository.findOne({
            where: { slug },
            relations: ['variants', 'variants.attributeValues', 'variants.attributeValues.attribute', 'attributes', 'attributes.values'],
        });
    }

    async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
        const product = await this.productRepository.findOne({
            where: excludeId ? { slug, id: Not(excludeId) } : { slug },
            select: ['id'],
        });

        return product !== null;
    }

    async remove(product: Product): Promise<Product> {
        return this.productRepository.remove(product);
    }

}