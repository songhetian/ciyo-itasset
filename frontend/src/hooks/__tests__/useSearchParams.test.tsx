import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSearchParams } from '../useSearchParams';
import { BrowserRouter, useLocation } from 'react-router-dom';
import React from 'react';

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(BrowserRouter, null, children);

describe('useSearchParams', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/test');
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(
      () => useSearchParams({ keyword: '', pageNum: 1, active: false }),
      { wrapper }
    );
    const [params] = result.current;
    expect(params.keyword).toBe('');
    expect(params.pageNum).toBe(1);
    expect(params.active).toBe(false);
  });

  it('should update params and sync to URL', () => {
    const { result } = renderHook(
      () => useSearchParams({ keyword: '', pageNum: 1 }),
      { wrapper }
    );

    act(() => {
      const [, setParams] = result.current;
      setParams({ keyword: 'test', pageNum: 2 });
    });

    const [params] = result.current;
    expect(params.keyword).toBe('test');
    expect(params.pageNum).toBe(2);
    expect(window.location.search).toContain('keyword=test');
    expect(window.location.search).toContain('pageNum=2');
  });

  it('should read initial params from URL', () => {
    window.history.pushState({}, '', '/test?keyword=hello&pageNum=3');

    const { result } = renderHook(
      () => useSearchParams({ keyword: '', pageNum: 1 }),
      { wrapper }
    );

    const [params] = result.current;
    expect(params.keyword).toBe('hello');
    expect(params.pageNum).toBe(3);
  });

  it('should not cause infinite render loops', () => {
    let renderCount = 0;

    const { result } = renderHook(() => {
      renderCount++;
      return useSearchParams({ keyword: '', pageNum: 1 });
    }, { wrapper });

    // 初始渲染 + 可能的 effect 触发，但不应超过 5 次
    expect(renderCount).toBeLessThan(5);
  });

  it('should reset params to default values', () => {
    const { result } = renderHook(
      () => useSearchParams({ keyword: '', pageNum: 1 }),
      { wrapper }
    );

    act(() => {
      const [, setParams] = result.current;
      setParams({ keyword: 'test', pageNum: 2 });
    });

    act(() => {
      const [, , resetParams] = result.current;
      resetParams();
    });

    const [params] = result.current;
    expect(params.keyword).toBe('');
    expect(params.pageNum).toBe(1);
    expect(window.location.search).toBe('');
  });
});
