import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getApiBaseUrl } from './baseUrl';

/** Logins go through the website's own address (see next.config.ts), so that their cookie works. */
export const AUTH_URL = '/backend-auth';

const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send and receive HttpOnly cookies across origins
});

// Add auth token to requests
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined' && config.baseURL !== AUTH_URL) {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

const endLogin = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  const authPages = ['/login', '/register', '/forgot-password', '/reset-password'];
  if (!authPages.some((page) => window.location.pathname.includes(page))) {
    window.location.href = '/login';
  }
};

const renewLogin = async (expired: string | null): Promise<string> => {
  const renew = async () => {
    // Another tab may have renewed it while this one waited
    const current = localStorage.getItem('token');
    if (current && current !== expired) return current;
    const response = await axios.post(`${AUTH_URL}/token/refresh`);
    localStorage.setItem('token', response.data.access);
    return response.data.access as string;
  };
  // One tab at a time: each renewal replaces the cookie that the next one needs
  return navigator.locks ? navigator.locks.request('renew-login', renew) : renew();
};

// Requests that fail together share one renewal
let renewal: Promise<string> | null = null;

// Renew an expired login and try the request again
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (
      typeof window === 'undefined' || error.response?.status !== 401 ||
      !request || request._retry || request.baseURL === AUTH_URL
    ) {
      return Promise.reject(error);
    }
    request._retry = true;

    const sent = String(request.headers.Authorization ?? '').replace('Bearer ', '') || null;
    try {
      renewal ??= renewLogin(sent).finally(() => { renewal = null; });
      await renewal;
    } catch (renewalError) {
      // Only a refusal ends the login, not a backend that is starting up or unreachable
      if (axios.isAxiosError(renewalError) && renewalError.response?.status === 401) endLogin();
      return Promise.reject(renewalError);
    }
    return apiClient(request);
  }
);

export default apiClient;
