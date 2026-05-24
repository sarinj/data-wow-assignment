import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';

import {
  ApiErrorResponseDto,
  ApiResponseDto,
  PaginationMetaDto,
} from '../dto/api-response.dto';

type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 500;
type SuccessStatus = 'ok' | 'created' | 'empty';
type ApiEndpointParamOptions = Parameters<typeof ApiParam>[0];

interface ApiEndpointDocsOptions {
  summary: string;
  bearerAuth?: boolean | string;
  body?: Type<unknown>;
  params?: ApiEndpointParamOptions[];
  pagination?: boolean;
  response?: {
    status?: SuccessStatus;
    type?: Type<unknown>;
    description: string;
    paginated?: boolean;
  };
  errors?: ErrorStatus[];
}

export function ApiEndpointDocs(options: ApiEndpointDocsOptions) {
  const decorators = [ApiOperation({ summary: options.summary })];

  if (options.bearerAuth) {
    const authName = typeof options.bearerAuth === 'string' ? options.bearerAuth : 'JWT';
    decorators.push(ApiBearerAuth(authName));
  }

  if (options.body) {
    decorators.push(ApiBody({ type: options.body }));
  }

  if (options.params?.length) {
    decorators.push(...options.params.map((param) => ApiParam(param)));
  }

  if (options.pagination) {
    decorators.push(ApiPaginationQuery());
  }

  if (options.response) {
    if (options.response.status === 'empty') {
      decorators.push(ApiEmptyResponse(options.response.description));
    } else if (options.response.type) {
      const responseDecorator = options.response.paginated
        ? ApiPaginatedEnvelopeOk
        : options.response.status === 'created'
          ? ApiEnvelopeCreated
          : ApiEnvelopeOk;

      decorators.push(responseDecorator(options.response.type, options.response.description));
    }
  }

  if (options.errors?.length) {
    decorators.push(ApiErrorResponses(...options.errors));
  }

  return applyDecorators(...decorators);
}

export function ApiEnvelopeOk(model: Type<unknown>, description: string) {
  return applyDecorators(
    ApiExtraModels(ApiResponseDto, PaginationMetaDto, model),
    ApiOkResponse({
      description,
      schema: successSchema(model),
    }),
  );
}

export function ApiEnvelopeCreated(model: Type<unknown>, description: string) {
  return applyDecorators(
    ApiExtraModels(ApiResponseDto, PaginationMetaDto, model),
    ApiCreatedResponse({
      description,
      schema: successSchema(model),
    }),
  );
}

export function ApiPaginatedEnvelopeOk(model: Type<unknown>, description: string) {
  return applyDecorators(
    ApiExtraModels(ApiResponseDto, PaginationMetaDto, model),
    ApiOkResponse({
      description,
      schema: paginatedSchema(model),
    }),
  );
}

export function ApiEmptyResponse(description = 'No content') {
  return ApiNoContentResponse({ description });
}

export function ApiErrorResponses(...statuses: ErrorStatus[]) {
  const decorators = statuses.map((status) => errorDecorator(status));
  return applyDecorators(
    ApiExtraModels(ApiErrorResponseDto),
    ...decorators,
  );
}

export function ApiPaginationQuery() {
  return applyDecorators(
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      example: 1,
      description: 'Page number, starting from 1.',
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      example: 10,
      description: 'Items per page. Maximum is 100.',
    }),
  );
}

function successSchema(model: Type<unknown>) {
  return {
    type: 'object',
    properties: {
      data: { $ref: getSchemaPath(model) },
    },
  };
}

function paginatedSchema(model: Type<unknown>) {
  return {
    type: 'object',
    properties: {
      data: {
        type: 'array',
        items: { $ref: getSchemaPath(model) },
      },
      meta: { $ref: getSchemaPath(PaginationMetaDto) },
    },
  };
}

function errorSchema(statusCode: ErrorStatus, error: string, message: string) {
  return {
    allOf: [{ $ref: getSchemaPath(ApiErrorResponseDto) }],
    example: {
      data: null,
      error: {
        statusCode,
        error,
        message,
        path: '/api/example',
        method: 'GET',
        timestamp: '2026-05-20T00:00:00.000Z',
      },
    },
  };
}

function errorDecorator(status: ErrorStatus) {
  const response = errorResponse(status);

  switch (status) {
    case 400:
      return ApiBadRequestResponse(response);
    case 401:
      return ApiUnauthorizedResponse(response);
    case 403:
      return ApiForbiddenResponse(response);
    case 404:
      return ApiNotFoundResponse(response);
    case 409:
      return ApiConflictResponse(response);
    case 500:
      return ApiInternalServerErrorResponse(response);
  }
}

function errorResponse(status: ErrorStatus) {
  const labels: Record<ErrorStatus, { error: string; message: string }> = {
    400: { error: 'Bad Request', message: 'Invalid request' },
    401: { error: 'Unauthorized', message: 'Unauthorized' },
    403: { error: 'Forbidden', message: 'You do not have permission to access this resource' },
    404: { error: 'Not Found', message: 'Resource not found' },
    409: { error: 'Conflict', message: 'Request conflicts with current state' },
    500: { error: 'Internal Server Error', message: 'Internal server error' },
  };

  return {
    description: labels[status].error,
    schema: errorSchema(status, labels[status].error, labels[status].message),
  };
}
