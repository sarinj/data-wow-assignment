import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 5 })
  totalPage: number;

  @ApiProperty({ example: 42 })
  totalCount: number;

  constructor(input: PaginationMetaDto) {
    this.page = input.page;
    this.limit = input.limit;
    this.totalPage = input.totalPage;
    this.totalCount = input.totalCount;
  }
}

export interface PaginatedData<T> {
  data: T[];
  meta: PaginationMetaDto;
}

export class ApiResponseDto<T> {
  @ApiProperty()
  data: T;

  @ApiPropertyOptional({ type: PaginationMetaDto })
  meta?: PaginationMetaDto;

  constructor(data: T, meta?: PaginationMetaDto) {
    this.data = data;

    if (meta) {
      this.meta = meta;
    }
  }

  static success<T>(data: T): ApiResponseDto<T> {
    return new ApiResponseDto(data);
  }

  static paginated<T>(
    data: T[],
    input: {
      page: number;
      limit: number;
      totalCount: number;
    },
  ): ApiResponseDto<T[]> {
    return new ApiResponseDto(
      data,
      new PaginationMetaDto({
        page: input.page,
        limit: input.limit,
        totalPage: Math.ceil(input.totalCount / input.limit),
        totalCount: input.totalCount,
      }),
    );
  }

  static fromPaginated<T>(input: PaginatedData<T>): ApiResponseDto<T[]> {
    return new ApiResponseDto(input.data, input.meta);
  }
}

export class ApiErrorDetailDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Bad Request' })
  error: string;

  @ApiProperty({
    oneOf: [
      { type: 'string', example: 'Invalid request' },
      {
        type: 'array',
        items: { type: 'string' },
        example: ['email must be an email'],
      },
    ],
  })
  message: string | string[];

  @ApiProperty({ example: '/api/auth/register' })
  path: string;

  @ApiProperty({ example: 'POST' })
  method: string;

  @ApiProperty({ example: '2026-05-20T00:00:00.000Z' })
  timestamp: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({ type: 'object', additionalProperties: false, nullable: true, example: null })
  data: null;

  @ApiProperty({ type: () => ApiErrorDetailDto })
  error: ApiErrorDetailDto;
}
