import apiClient, { AUTH_URL } from './client';

const viaWebsite = { baseURL: AUTH_URL };

export interface PasswordResetConfirmData {
  uidb64: string;
  token: string;
  password: string;
  password2: string;
}

export const authApi = {
  login: (username: string, password: string) =>
    apiClient.post('/login', { username, password }, viaWebsite),

  register: (username: string, password: string, email: string, firstName?: string, lastName?: string) =>
    apiClient.post('/register', {
      username,
      password,
      password2: password,
      email,
      first_name: firstName || '',
      last_name: lastName || '',
    }, viaWebsite),

  getCurrentUser: () =>
    apiClient.get('/auth/me/'),

  logout: async () => {
    try {
      await apiClient.post('/logout', undefined, viaWebsite);
    } catch {
      // Ignore network errors on logout
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  },

  requestPasswordReset: (email: string) =>
    apiClient.post('/auth/password-reset/', { email }),

  confirmPasswordReset: (data: PasswordResetConfirmData) =>
    apiClient.post('/auth/password-reset/confirm/', data),
};
