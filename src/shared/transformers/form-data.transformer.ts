import { BadRequestException } from '@nestjs/common';

export function parseFormBoolean(value: unknown): boolean | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }

    if (typeof value === 'boolean') {
        return value;
    }

    if (value === 'true' || value === '1') {
        return true;
    }

    if (value === 'false' || value === '0') {
        return false;
    }

    throw new BadRequestException('Invalid boolean form field');
}

export function parseFormNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }

    if (typeof value === 'number') {
        return value;
    }

    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
        throw new BadRequestException('Invalid number form field');
    }

    return parsed;
}

export function parseFormJson<T>(value: unknown): T | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }

    if (typeof value === 'object') {
        return value as T;
    }

    if (typeof value !== 'string') {
        throw new BadRequestException('Invalid JSON form field');
    }

    try {
        return JSON.parse(value) as T;
    } catch {
        throw new BadRequestException('Invalid JSON form field');
    }
}
