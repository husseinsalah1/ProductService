import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Category } from "./entities/category.entity";
import { CreateCategoryCommand, UpdateCategoryCommand } from "./application/commands/category.commands";
import { ICategoryRepository, TYPEORM_CATEGORY_REPOSITORY } from "./domain/repositories/category.repository.port";
import { slugify } from "@/shared/utils/slug.util";
import { GalleryImageService } from "@/shared/services/gallery-image.service";
import { applyImagesOnCreate, applyImagesOnUpdate } from "@/shared/services/entity-images.helper";
import { collectImageAssets } from "@/shared/utils/image-asset.util";

@Injectable()
export class CategoryService {
    constructor(
        @Inject(TYPEORM_CATEGORY_REPOSITORY)
        private readonly categoryRepository: ICategoryRepository,
        private readonly galleryImageService: GalleryImageService,
    ) { }

    async create(command: CreateCategoryCommand): Promise<Category> {
        const slug = await this.resolveSlug(command.slug ?? command.name);

        const category = this.categoryRepository.create({
            name: command.name,
            slug,
            description: command.description,
            isActive: command.isActive ?? true,
        });

        await applyImagesOnCreate(category, command, this.galleryImageService);

        return this.categoryRepository.save(category);
    }

    async findAll(): Promise<Category[]> {
        return this.categoryRepository.findAll();
    }

    async findOne(id: string): Promise<Category> {
        const category = await this.categoryRepository.findById(id);
        if (!category) {
            throw new NotFoundException(`Category with id ${id} not found`);
        }

        return category;
    }

    async findBySlug(slug: string): Promise<Category> {
        const category = await this.categoryRepository.findBySlug(slug);
        if (!category) {
            throw new NotFoundException(`Category with slug ${slug} not found`);
        }

        return category;
    }

    async update(id: string, command: UpdateCategoryCommand): Promise<Category> {
        const category = await this.findOne(id);
        const slug = await this.resolveSlugForUpdate(category, command);

        const updated = this.categoryRepository.create({
            ...category,
            name: command.name ?? category.name,
            description: command.description ?? category.description,
            isActive: command.isActive ?? category.isActive,
            slug,
            id: category.id,
        });

        await applyImagesOnUpdate(updated, command, this.galleryImageService);

        return this.categoryRepository.save(updated);
    }

    async remove(id: string): Promise<Category> {
        const category = await this.findOne(id);
        await this.galleryImageService.deleteAssets(
            collectImageAssets(category.mainImage, category.images),
        );
        return this.categoryRepository.remove(category);
    }

    private async resolveSlug(base: string, excludeId?: string): Promise<string> {
        const normalized = slugify(base);
        if (!normalized) {
            throw new BadRequestException('Could not generate a valid slug');
        }

        if (await this.categoryRepository.existsBySlug(normalized, excludeId)) {
            throw new ConflictException(`Category with slug "${normalized}" already exists`);
        }

        return normalized;
    }

    private async resolveSlugForUpdate(
        category: Category,
        command: UpdateCategoryCommand,
    ): Promise<string> {
        if (command.slug !== undefined) {
            return this.resolveSlug(command.slug, category.id);
        }

        if (command.name !== undefined && command.name !== category.name) {
            return this.resolveSlug(command.name, category.id);
        }

        return category.slug;
    }
}
