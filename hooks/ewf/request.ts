import { getAccessToken } from '@/utils/auth';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';

export type ApiResult<T> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[] | string>;
};

type RequestPayload<T> = { response: Response; result: ApiResult<T> };

const inflightGetRequests = new Map<string, Promise<RequestPayload<unknown>>>();
const recentGetResponses = new Map<string, { at: number; payload: RequestPayload<unknown> }>();

const GET_CACHE_TTL_MS = 1500;

function buildRequestKey(token: string, url: string, init: RequestInit): string {
  const method = (init.method || 'GET').toUpperCase();
  const body = typeof init.body === 'string' ? init.body : '';
  return `${method}::${url}::${token}::${body}`;
}

function isGetRequest(init: RequestInit): boolean {
  return (init.method || 'GET').toUpperCase() === 'GET';
}

export async function ewfAuthorizedRequest<T>(
  url: string,
  init: RequestInit,
): Promise<RequestPayload<T>> {
  const token = getAccessToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  const requestKey = buildRequestKey(token, url, init);
  const isGet = isGetRequest(init);

  if (isGet) {                  
    const cached = recentGetResponses.get(requestKey);
    if (cached && Date.now() - cached.at < GET_CACHE_TTL_MS) {
      return cached.payload as RequestPayload<T>;
    }

    const inflight = inflightGetRequests.get(requestKey);
    if (inflight) {
      return (await inflight) as RequestPayload<T>;
    }
  }

  const requestPromise: Promise<RequestPayload<T>> = (async () => {
    const response = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(init.headers || {}),
      },
    });

    const text = await response.text();
    if (!text) {
      throw new Error(`Empty response received (HTTP ${response.status}).`);
    }

    let result: ApiResult<T>;
    try {
      result = JSON.parse(text) as ApiResult<T>;
    } catch {
      throw new Error(`Invalid response format received (HTTP ${response.status}).`);
    }

    if (Object.prototype.hasOwnProperty.call(result, 'data')) {
      result.data = decryptIfEnabled(result.data as T);
    }

    return { response, result };
  })();

  if (isGet) {
    inflightGetRequests.set(requestKey, requestPromise as Promise<RequestPayload<unknown>>);
  }

  try {
    const payload = await requestPromise;
    if (isGet) {
      recentGetResponses.set(requestKey, { at: Date.now(), payload: payload as RequestPayload<unknown> });
    }
    return payload;
  } finally {
    if (isGet) {
      inflightGetRequests.delete(requestKey);
    }
  }
}