import { describe, expect, it } from 'vitest';
import { Result, RequestConfig, PageResult } from '../request';

describe('Request 类型定义', () => {
  test('Result 类型定义正确（使用 msg 字段，与后端一致）', () => {
    const result: Result<{ id: number }> = {
      code: 200,
      msg: 'success',
      data: { id: 1 },
    };
    expect(result.code).toBe(200);
    expect(result.msg).toBe('success');
    expect(result.data).toEqual({ id: 1 });
  });

  test('RequestConfig 类型继承自 AxiosRequestConfig', () => {
    const config: RequestConfig = {
      url: '/api/test',
      method: 'get',
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' },
    };
    expect(config.url).toBe('/api/test');
    expect(config.method).toBe('get');
    expect(config.timeout).toBe(10000);
  });

  test('Result 支持泛型', () => {
    const stringResult: Result<string> = {
      code: 200,
      msg: 'success',
      data: 'test',
    };
    const arrayResult: Result<number[]> = {
      code: 200,
      msg: 'success',
      data: [1, 2, 3],
    };
    expect(stringResult.data).toBe('test');
    expect(arrayResult.data).toEqual([1, 2, 3]);
  });

  test('PageResult 分页类型与后端一致（records/total/size/current）', () => {
    const page: PageResult<{ id: number }> = {
      records: [{ id: 1 }, { id: 2 }],
      total: 100,
      size: 10,
      current: 1,
    };
    expect(page.records).toHaveLength(2);
    expect(page.total).toBe(100);
    expect(page.size).toBe(10);
    expect(page.current).toBe(1);
  });
});
