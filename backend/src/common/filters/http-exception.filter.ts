import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

type ExceptionResponse =
  | string
  | {
      error?: unknown;
      message?: unknown;
      statusCode?: unknown;
    };

interface NormalizedError {
  error: string;
  message: string | string[];
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const statusCode = this.getStatusCode(exception);
    const normalizedError = this.normalizeError(exception, statusCode);

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(statusCode).json({
      data: null,
      error: {
        statusCode,
        error: normalizedError.error,
        message: normalizedError.message,
        path: request.url,
        method: request.method,
        timestamp: new Date().toISOString(),
      },
    });
  }

  private getStatusCode(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private normalizeError(exception: unknown, statusCode: number): NormalizedError {
    if (!(exception instanceof HttpException)) {
      return {
        error: this.toErrorLabel(statusCode),
        message: 'Internal server error',
      };
    }

    const exceptionResponse = exception.getResponse() as ExceptionResponse;

    if (typeof exceptionResponse === 'string') {
      return {
        error: this.toErrorLabel(statusCode),
        message: exceptionResponse,
      };
    }

    return {
      error:
        typeof exceptionResponse.error === 'string'
          ? exceptionResponse.error
          : this.toErrorLabel(statusCode),
      message: this.toMessage(exceptionResponse.message, exception.message),
    };
  }

  private toMessage(message: unknown, fallback: string): string | string[] {
    if (typeof message === 'string') {
      return message;
    }

    if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
      return message;
    }

    return fallback;
  }

  private toErrorLabel(statusCode: number): string {
    const statusName = HttpStatus[statusCode];

    if (!statusName) {
      return 'Error';
    }

    return statusName
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
