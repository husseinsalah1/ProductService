import { Category } from "../../entities/category.entity";

export const TYPEORM_CATEGORY_REPOSITORY = 'TYPEORM_CATEGORY_REPOSITORY';

export interface ICategoryRepository {
    create(category: Partial<Category>): Category;
    save(category: Partial<Category>): Promise<Category>;
    findAll(): Promise<Category[]>;
    findById(id: string): Promise<Category | null>;
    findBySlug(slug: string): Promise<Category | null>;
    existsBySlug(slug: string, excludeId?: string): Promise<boolean>;
    remove(category: Category): Promise<Category>;
}
