import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Query,
    Patch,
    Post,
    UploadedFiles,
    UseInterceptors,
} from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { MULTIPART_PRODUCT_FILE_FIELDS } from "@/shared/constants/multipart-image-fields.constant";
import {
    extractProductMultipartImages,
    ProductMultipartImageFiles,
} from "@/shared/utils/multipart-images.util";
import { ProductMapper } from "./application/mappers/product.mapper";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ListProductsQueryDto } from "./dto/list-products-query.dto";
import { InterceptorResponse } from "@/shared/interceptors/transform.interceptor";
import { ProductService } from "./product.service";
import { PermissionKey } from "@/shared/enums/permission.enum";
import { Permissions } from "@/shared/decorators/permissions.decorator";
import { Public } from "@/shared/decorators/public.decorator";
import type { AuthenticatedUser } from "@/shared/types/request-with-user";
import { CurrentUser } from "@/shared/decorators/current-user.decorator";

@Controller('products')
export class ProductController {
    constructor(
        private readonly productService: ProductService,
    ) { }

    private resolveSupplierId(user: AuthenticatedUser): string {
        const supplierId = user.supplierId ?? user.userId ?? user.sub;
        if (!supplierId) {
            throw new BadRequestException('Token does not include supplier identity');
        }
        return supplierId;
    }

    // @Permissions(PermissionKey.PRODUCTS_CREATE)
    @Post()
    @UseInterceptors(FileFieldsInterceptor([...MULTIPART_PRODUCT_FILE_FIELDS]))
    async create(
        @Body() dto: CreateProductDto,
        @UploadedFiles() files: ProductMultipartImageFiles,
        @CurrentUser() user: AuthenticatedUser,
    ) {
        const supplierId = this.resolveSupplierId(user);
        const command = ProductMapper.toCreateCommand(
            dto,
            supplierId,
            extractProductMultipartImages(files),
        );
        const product = await this.productService.create(command);
        return ProductMapper.toResponse(product);
    }

    @Public()
    @Get()
    async findAll(
        @Query() query: ListProductsQueryDto,
    ): Promise<InterceptorResponse<ReturnType<typeof ProductMapper.toResponse>[]>> {
        const { items, meta } = await this.productService.findAll(query);
        return {
            data: items.map(ProductMapper.toResponse),
            meta,
        };
    }

    // @Permissions(PermissionKey.PRODUCTS_READ)
    @Get('my')
    async findMyProducts(@CurrentUser() user: AuthenticatedUser) {
        const supplierId = this.resolveSupplierId(user);
        const products = await this.productService.findMyProducts(supplierId);
        return products.map(ProductMapper.toResponse);
    }

    @Public()
    @Get('slug/:slug')
    async findBySlug(@Param('slug') slug: string) {
        const product = await this.productService.findBySlug(slug);
        return ProductMapper.toResponse(product);
    }

    @Public()
    @Get(':id')
    async findOne(@Param('id') id: string) {
        const product = await this.productService.findOne(id);
        return ProductMapper.toResponse(product);
    }

    // @Permissions(PermissionKey.PRODUCTS_UPDATE)
    @Patch(':id')
    @UseInterceptors(FileFieldsInterceptor([...MULTIPART_PRODUCT_FILE_FIELDS]))
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateProductDto,
        @UploadedFiles() files: ProductMultipartImageFiles,
    ) {
        const command = ProductMapper.toUpdateCommand(
            dto,
            extractProductMultipartImages(files),
        );
        const product = await this.productService.update(id, command);
        return ProductMapper.toResponse(product);
    }

    // @Permissions(PermissionKey.PRODUCTS_DELETE)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        const product = await this.productService.remove(id);
        return ProductMapper.toResponse(product);
    }
}
