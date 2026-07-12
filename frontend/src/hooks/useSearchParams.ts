import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useHistory } from 'react-router-dom';

export function useSearchParams<T extends Record<string, string | number | boolean | undefined>>(
  defaultValues: T
) {
  const location = useLocation();
  const history = useHistory();

  const defaultsRef = useRef(defaultValues);
  const paramsRef = useRef<T>(defaultValues);

  const getParamsFromUrl = useCallback((): Partial<T> => {
    const params = new URLSearchParams(location.search);
    const result: Partial<T> = {};
    const defaults = defaultsRef.current;
    Object.keys(defaults).forEach((key) => {
      const value = params.get(key);
      if (value !== null) {
        const defaultValue = defaults[key];
        if (typeof defaultValue === 'number') {
          const numValue = Number(value);
          if (!isNaN(numValue)) {
            result[key as string] = numValue as T[keyof T];
          }
        } else if (typeof defaultValue === 'boolean') {
          result[key as string] = (value === 'true') as T[keyof T];
        } else {
          result[key as string] = value as T[keyof T];
        }
      }
    });
    return result;
  }, [location.search]);

  const [params, setParamsState] = useState<T>(() => ({
    ...defaultsRef.current,
    ...getParamsFromUrl(),
  }));

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    const urlParams = getParamsFromUrl();
    const defaults = defaultsRef.current;
    const current = paramsRef.current;

    const shouldUpdate = Object.keys(defaults).some(
      (key) => String(current[key as keyof T]) !== String(urlParams[key as keyof T] ?? defaults[key as keyof T])
    );

    if (shouldUpdate) {
      setParamsState({ ...defaults, ...urlParams });
    }
  }, [location.search, getParamsFromUrl]);

  const setParams = useCallback(
    (newParams: Partial<T>, replace = false) => {
      const updatedParams = { ...paramsRef.current, ...newParams };
      paramsRef.current = updatedParams;

      const searchParams = new URLSearchParams();
      const defaults = defaultsRef.current;

      Object.keys(updatedParams).forEach((key) => {
        const value = updatedParams[key as keyof T];
        const defaultValue = defaults[key as keyof T];
        if (
          value !== undefined &&
          value !== null &&
          value !== '' &&
          value !== defaultValue
        ) {
          searchParams.set(key, String(value));
        }
      });

      const search = searchParams.toString();
      const newPath = search ? `${location.pathname}?${search}` : location.pathname;

      if (replace) {
        history.replace(newPath);
      } else {
        history.push(newPath);
      }

      setParamsState(updatedParams);
    },
    [location.pathname, history]
  );

  const resetParams = useCallback(() => {
    paramsRef.current = defaultsRef.current;
    history.push(location.pathname);
    setParamsState(defaultsRef.current);
  }, [history, location.pathname]);

  return [params, setParams, resetParams] as const;
}
