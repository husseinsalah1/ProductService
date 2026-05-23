import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Category } from "../../entities/category.entity";
import { ICategoryRepository } from "../../domain/repositories/category.repository.port";
import { Not, Repository } from "typeorm";

@Injectable()
export class TypeormCategoryRepository implements ICategoryRepository {
    constructor(
        @InjectRepository(Category)
        private readonly categoryRepository: Repository<Category>,
    ) { }

    create(category: Category): Category {
        return this.categoryRepository.create(category);
    }

    async save(category: Category): Promise<Category> {
        return this.categoryRepository.save(category);
    }

    async findAll(): Promise<Category[]> {
        return this.categoryRepository.find();
    }

    async findById(id: string): Promise<Category | null> {
        return this.categoryRepository.findOne({ where: { id } });
    }

    async findBySlug(slug: string): Promise<Category | null> {
        return this.categoryRepository.findOne({ where: { slug } });
    }

    async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
        const category = await this.categoryRepository.findOne({
            where: excludeId ? { slug, id: Not(excludeId) } : { slug },
            select: ['id'],
        });

        return category !== null;
    }

    async remove(category: Category): Promise<Category> {
        return this.categoryRepository.remove(category);
    }
}
