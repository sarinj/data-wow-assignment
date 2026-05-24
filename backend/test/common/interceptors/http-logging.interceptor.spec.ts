import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';

import { Role } from '../../../src/common/enums/role.enum';
import { HttpLoggingInterceptor } from '../../../src/common/interceptors/http-logging.interceptor';

describe('HttpLoggingInterceptor', () => {
  let interceptor: HttpLoggingInterceptor;
  let logSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    interceptor = new HttpLoggingInterceptor();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs HTTP request completion with status and user context', async () => {
    await lastValueFrom(
      interceptor.intercept(createHttpContext(), createHandler({ ok: true })),
    );

    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(
        /^GET \/api\/concerts 200 \+\d+ms userId=6a4cf35f-4573-4c6f-8917-82f67db16e19$/,
      ),
    );
  });

  it('passes through non-HTTP contexts without logging', async () => {
    const result = await lastValueFrom(
      interceptor.intercept(createRpcContext(), createHandler({ ok: true })),
    );

    expect(result).toEqual({ ok: true });
    expect(logSpy).not.toHaveBeenCalled();
  });

  function createHandler(value: unknown): CallHandler {
    return {
      handle: () => of(value),
    };
  }

  function createHttpContext(): ExecutionContext {
    return {
      getType: () => 'http',
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          originalUrl: '/api/concerts',
          url: '/concerts',
          user: {
            id: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
            fullName: 'Sara John',
            email: 'user@example.com',
            role: Role.USER,
          },
        }),
        getResponse: () => ({
          statusCode: 200,
        }),
      }),
    } as ExecutionContext;
  }

  function createRpcContext(): ExecutionContext {
    return {
      getType: () => 'rpc',
    } as ExecutionContext;
  }
});
