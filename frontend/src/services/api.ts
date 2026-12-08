import axios from 'axios';

const resolveApiBaseUrl = (): string => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    const clean = configured.replace(/\/+$/, '');
    return clean.endsWith('/api') ? clean : `${clean}/api`;
  }
  return import.meta.env.DEV
    ? '/api'
    : 'https://conference-backend-olive.vercel.app/api';
};

export const API_BASE_URL = resolveApiBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Do not attempt to refresh if the request was itself auth/login or auth/refresh-token
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/refresh-token');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('storage'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );
        const newToken = res.data?.data?.token;

        if (newToken) {
          localStorage.setItem('token', newToken);
          api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken);
          return api(originalRequest);
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('storage'));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const validateImageFile = (file: File): string | null => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type.toLowerCase())) {
    return 'Please upload a valid image file (JPG, JPEG, PNG, or WebP).';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'Image file size must be 5 MB or less.';
  }
  return null;
};

export const uploadTenantImage = async (
  tenantId: string,
  file: File,
  options: { context?: string; oldPublicId?: string; altText?: string; onProgress?: (pct: number) => void } = {}
): Promise<{ url: string; publicId: string; media?: any }> => {
  const err = validateImageFile(file);
  if (err) throw new Error(err);

  const formData = new FormData();
  formData.append('image', file);
  if (options.context) formData.append('context', options.context);
  if (options.oldPublicId) formData.append('oldPublicId', options.oldPublicId);
  if (options.altText) formData.append('altText', options.altText);

  const res = await api.post(`/tenants/${tenantId}/media/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (options.onProgress && progressEvent.total) {
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        options.onProgress(pct);
      }
    },
  });
  return res.data.data;
};

export const deleteTenantImageByPublicId = async (tenantId: string, publicId: string) => {
  if (!publicId) return;
  await api.delete(`/tenants/${tenantId}/media/by-public-id`, { data: { publicId } });
};

export const uploadProfileAvatar = async (
  file: File
): Promise<{ url: string; publicId: string; user: any }> => {
  const err = validateImageFile(file);
  if (err) throw new Error(err);

  const formData = new FormData();
  formData.append('image', file);

  const res = await api.post('/auth/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
};

export const deleteProfileAvatar = async (): Promise<{ user: any }> => {
  const res = await api.delete('/auth/profile/avatar');
  return res.data.data;
};

export default api;
