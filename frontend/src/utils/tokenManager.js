// Token management utilities

const TOKEN_KEY = 'peoplerise_token';
const EMPLOYEE_ID_KEY = 'peoplerise_employee_id';

export const tokenManager = {
  // Save token to localStorage
  setToken: (token) => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  // Get token from localStorage
  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Remove token from localStorage
  removeToken: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMPLOYEE_ID_KEY);
  },

  // Check if token exists
  hasToken: () => {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  // Save employee ID
  setEmployeeId: (employeeId) => {
    localStorage.setItem(EMPLOYEE_ID_KEY, employeeId.toString());
  },

  // Get employee ID
  getEmployeeId: () => {
    return localStorage.getItem(EMPLOYEE_ID_KEY);
  },

  // Check if token is expired (basic check)
  isTokenExpired: () => {
    const token = tokenManager.getToken();
    if (!token) return true;

    try {
      // Decode JWT token (basic parsing)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      return Date.now() >= expirationTime;
    } catch (error) {
      return true; // If we can't parse, assume expired
    }
  }
};
