import {
  ArgumentsHost,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

import { HttpExceptionFilter } from '../../../src/common/filters/http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let response: {
    status: jest.Mock;
    json: jest.Mock;
  };

  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    filter = new HttpExceptionFilter();
    response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('formats HTTP exceptions with the response envelope', () => {
    filter.catch(
      new BadRequestException({
        message: ['email must be an email'],
        error: 'Bad Request',
        statusCode: 400,
      }),
      createHost(),
    );

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      data: null,
      error: {
        statusCode: 400,
        error: 'Bad Request',
        message: ['email must be an email'],
        path: '/api/auth/register',
        method: 'POST',
        timestamp: expect.any(String),
      },
    });
  });

  it('hides unknown internal error messages', () => {
    filter.catch(new Error('Database secret leaked'), createHost());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      data: null,
      error: {
        statusCode: 500,
        error: 'Internal Server Error',
        message: 'Internal server error',
        path: '/api/auth/register',
        method: 'POST',
        timestamp: expect.any(String),
      },
    });
  });

  it('formats string HttpException responses', () => {
    filter.catch(new InternalServerErrorException('Something broke'), createHost());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      data: null,
      error: {
        statusCode: 500,
        error: 'Internal Server Error',
        message: 'Something broke',
        path: '/api/auth/register',
        method: 'POST',
        timestamp: expect.any(String),
      },
    });
  });

  function createHost(): ArgumentsHost {
    return {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => ({
          method: 'POST',
          url: '/api/auth/register',
        }),
      }),
    } as ArgumentsHost;
  }
});
