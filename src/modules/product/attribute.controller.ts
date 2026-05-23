import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '@/shared/decorators/public.decorator';
import { AttributeService } from './attribute.service';
import { AttributeMapper } from './application/mappers/attribute.mapper';

@Controller('attributes')
export class AttributeController {
    constructor(
        private readonly attributeService: AttributeService,
    ) { }

    @Public()
    @Get()
    async findAll() {
        const attributes = await this.attributeService.findAll();
        return attributes.map(AttributeMapper.toResponse);
    }

    @Public()
    @Get(':id')
    async findOne(@Param('id') id: string) {
        const attribute = await this.attributeService.findOne(id);
        return AttributeMapper.toResponse(attribute);
    }
}
