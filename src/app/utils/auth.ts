const TOKEN_KEY = 'token';
const TOKEN_EXPIRY_KEY = 'tokenExpiry';

export const isTokenExpired = (): boolean => {
  const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
  if (!expiry) return true;
  return Date.now() >= parseInt(expiry, 10);
};

export const clearAuth = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
  localStorage.removeItem('role');
};

export const getToken = (): string | null => {
  if (isTokenExpired()) {
    clearAuth();
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
};

export const setAuth = (token: string, expiresInSeconds: number = 7 * 24 * 60 * 60): void => {
  const expiry = Date.now() + expiresInSeconds * 1000;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_EXPIRY_KEY, expiry.toString());
};

export const isAuthenticated = (): boolean => {
  return getToken() !== null;
};

export const logout = (): void => {
  clearAuth();
  window.location.href = '/login';
};

export const checkAuthExpiry = (): void => {
  if (isTokenExpired()) {
    logout();
  }
};
