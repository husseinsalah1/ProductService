import { PaginatedResult } from "@/shared/types/paginated-result.interface";
import { Product } from "../../entities/product.entity";

export const TYPEORM_PRODUCT_REPOSITORY = 'TYPEORM_PRODUCT_REPOSITORY';

export interface ProductListFilters {
    page: number;
    limit: number;
    skip: number;
    categoryId?: string;
    isActive?: boolean;
    supplierId?: string;
}

export interface IProductRepository {
    create(product: Partial<Product>): Product;
    save(product: Partial<Product>): Promise<Product>;
    findPaginated(filters: ProductListFilters): Promise<PaginatedResult<Product>>;
    findBySupplierId(supplierId: string): Promise<Product[]>;
    findById(id: string): Promise<Product | null>;
    findBySlug(slug: string): Promise<Product | null>;
    existsBySlug(slug: string, excludeId?: string): Promise<boolean>;
    remove(product: Product): Promise<Product>;
}