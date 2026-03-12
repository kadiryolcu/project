// useApi hook - API çağrıları için custom hook
import { useState, useEffect, useCallback } from 'react';
import { ApiResponse } from '../types';

// Hook options tipi
interface UseApiOptions<T> {
  immediate?: boolean; // Component mount olduğunda hemen çağır
  onSuccess?: (data: T) => void;
  onError?: (error: any) => void;
  retryCount?: number;
  retryDelay?: number;
}

// Hook return tipi
interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: any;
  execute: (params?: any) => Promise<T | null>;
  reset: () => void;
  refetch: () => Promise<T | null>;
}

// useApi hook - generic API çağrı hook'u
export const useApi = <T = any>(
  apiCall: () => Promise<ApiResponse<T>>,
  options: UseApiOptions<T> = {}
): UseApiReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<any>(null);

  const {
    immediate = false,
    onSuccess,
    onError,
    retryCount = 0,
    retryDelay = 1000,
  } = options;

  // API çağrı fonksiyonu
  const execute = useCallback(
    async (params?: any): Promise<T | null> => {
      try {
        setLoading(true);
        setError(null);
        
        let retries = 0;
        let lastError: any = null;

        // Retry mekanizması
        while (retries <= retryCount) {
          try {
            const response = await apiCall();
            setData(response.data);
            
            if (onSuccess) {
              onSuccess(response.data);
            }
            
            return response.data;
          } catch (err) {
            lastError = err;
            retries++;
            
            if (retries <= retryCount) {
              await new Promise(resolve => setTimeout(resolve, retryDelay));
            }
          }
        }
        
        throw lastError;
      } catch (err) {
        setError(err);
        
        if (onError) {
          onError(err);
        }
        
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiCall, onSuccess, onError, retryCount, retryDelay]
  );

  // Veriyi yeniden çağır
  const refetch = useCallback(async (): Promise<T | null> => {
    return execute();
  }, [execute]);

  // State'i resetle
  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  // Component mount olduğunda çağır
  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return {
    data,
    loading,
    error,
    execute,
    reset,
    refetch,
  };
};

// useLazyApi hook - deferred API çağrıları için
export const useLazyApi = <T = any>(
  apiCall: () => Promise<ApiResponse<T>>,
  options: UseApiOptions<T> = {}
): UseApiReturn<T> => {
  return useApi(apiCall, { ...options, immediate: false });
};

// usePaginationApi hook - sayfalı veri için
interface UsePaginationApiReturn<T> extends UseApiReturn<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  nextPage: () => void;
  previousPage: () => void;
}

export const usePaginationApi = <T = any>(
  apiCall: (page: number, pageSize: number) => Promise<ApiResponse<T[]>>,
  initialPage: number = 1,
  initialPageSize: number = 10,
  options: UseApiOptions<T[]> = {}
): UsePaginationApiReturn<T> => {
  const [page, setPage] = useState<number>(initialPage);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);
  const [total, setTotal] = useState<number>(0);

  // Sayfalı API çağrısı
  const paginatedApiCall = useCallback(() => {
    return apiCall(page, pageSize);
  }, [apiCall, page, pageSize]);

  const apiResult = useApi(paginatedApiCall, {
    ...options,
    onSuccess: (data) => {
      setTotal(data.length); // Backend'den total count gelmeli
      if (options.onSuccess) {
        options.onSuccess(data);
      }
    },
  });

  const totalPages = Math.ceil(total / pageSize);
  const hasNext = page < totalPages;
  const hasPrevious = page > 1;

  const nextPage = useCallback(() => {
    if (hasNext) {
      setPage(page + 1);
    }
  }, [page, hasNext]);

  const previousPage = useCallback(() => {
    if (hasPrevious) {
      setPage(page - 1);
    }
  }, [page, hasPrevious]);

  return {
    ...apiResult,
    pagination: {
      page,
      pageSize,
      total,
      totalPages,
      hasNext,
      hasPrevious,
    },
    setPage,
    setPageSize,
    nextPage,
    previousPage,
  };
};

export default useApi;
