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
import { MULTIPART_IMAGE_FILE_FIELDS } from "@/shared/constants/multipart-image-fields.constant";
import {
    extractMultipartImages,
    MultipartImageFiles,
} from "@/shared/utils/multipart-images.util";
import { CategoryMapper } from "./application/mappers/category.mapper";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import { CategoryService } from "./category.service";
import { Permissions } from "@/shared/decorators/permissions.decorator";
import { Public } from "@/shared/decorators/public.decorator";
import { PermissionKey } from "@/shared/enums/permission.enum";

@Controller('categories')
export class CategoryController {
    constructor(
        private readonly categoryService: CategoryService,
    ) { }

    // @Permissions(PermissionKey.CATEGORIES_CREATE)
    @Post()
    @UseInterceptors(FileFieldsInterceptor([...MULTIPART_IMAGE_FILE_FIELDS]))
    async create(
        @Body() dto: CreateCategoryDto,
        @UploadedFiles() files: MultipartImageFiles,
    ) {
        const command = CategoryMapper.toCreateCommand(
            dto,
            extractMultipartImages(files),
        );
        const category = await this.categoryService.create(command);
        return CategoryMapper.toResponse(category);
    }

    @Public()
    @Get()
    async findAll() {
        const categories = await this.categoryService.findAll();
        return categories.map(CategoryMapper.toResponse);
    }

    @Public()
    @Get('slug/:slug')
    async findBySlug(@Param('slug') slug: string) {
        const category = await this.categoryService.findBySlug(slug);
        return CategoryMapper.toResponse(category);
    }

    @Public()
    @Get(':id')
    async findOne(@Param('id') id: string) {
        const category = await this.categoryService.findOne(id);
        return CategoryMapper.toResponse(category);
    }

    // @Permissions(PermissionKey.CATEGORIES_UPDATE)
    @Patch(':id')
    @UseInterceptors(FileFieldsInterceptor([...MULTIPART_IMAGE_FILE_FIELDS]))
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateCategoryDto,
        @UploadedFiles() files: MultipartImageFiles,
    ) {
        const command = CategoryMapper.toUpdateCommand(
            dto,
            extractMultipartImages(files),
        );
        const category = await this.categoryService.update(id, command);
        return CategoryMapper.toResponse(category);
    }

    // @Permissions(PermissionKey.CATEGORIES_DELETE)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        const category = await this.categoryService.remove(id);
        return CategoryMapper.toResponse(category);
    }
}
