export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    throw new Error('Chưa cấu hình địa chỉ API MDucDelivery.');
  }

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body != null) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }
    throw new Error('Không kết nối được với máy chủ vận chuyển.');
  }

  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return (await response.json()) as T;
}
