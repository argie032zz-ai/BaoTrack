import { apiRequest } from "./apiClient";

const authService = {
  // Login
  login: async (credentials) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
    });

    return data;
  },

  // Logout
  logout: async () => {
    return apiRequest("/auth/logout", {
      method: "POST",
    });
  },

  // Get current authenticated user
  getCurrentUser: async () => {
    const data = await apiRequest("/auth/me", {
      method: "GET",
    });

    return data.user;
  },

  // Request password reset OTP
  requestPasswordReset: async (channel, destination) => {
    return apiRequest("/auth/forgot-password", {
      method: "POST",
      body: {
        channel,
        destination,
      },
    });
  },

  // Verify password reset OTP
  verifyPasswordResetOtp: async (channel, destination, otp) => {
    return apiRequest("/auth/verify-otp", {
      method: "POST",
      body: {
        channel,
        destination,
        otp,
      },
    });
  },

  // Reset password using the verified reset token
  resetPassword: async (resetToken, newPassword) => {
    return apiRequest("/auth/reset-password", {
      method: "POST",
      body: {
        resetToken,
        newPassword,
      },
    });
  },

  // Resend OTP
  resendPasswordResetOtp: async (channel, destination) => {
    return apiRequest("/auth/resend-otp", {
      method: "POST",
      body: {
        channel,
        destination,
      },
    });
  },

  // Register a new user
  register: async (userData) => {
    return apiRequest("/auth/register", {
      method: "POST",
      body: userData,
    });
  },
};

export const login = authService.login;
export const logout = authService.logout;
export const getCurrentUser = authService.getCurrentUser;

export default authService;
