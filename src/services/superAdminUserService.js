import axiosInstance from '../axios/axios.js';

/**
 * Super Admin User Management API Service
 * Integrates all 7 documented endpoints under /superadmin/users
 * Strict Role Requirement: SuperAdmin only
 */

export const extractApiError = (error, defaultMsg = 'An unexpected error occurred.') => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const message = data?.message || data?.Message || error?.message || defaultMsg;
  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    data.errors.forEach((err) => {
      if (err?.field) {
        fieldErrors[err.field] = err.message;
      }
    });
  }
  return { status, message, fieldErrors, raw: data };
};

export const superAdminUserService = {
  /**
   * 1. List users
   * GET /superadmin/users
   * @param {Object} [filters] - { roleName, isActive, page, pageSize }
   * @returns {Promise<{ users: Array, meta: Object, message: string }>}
   */
  getUsers: async (filters = {}) => {
    const params = {};
    if (filters.roleName && filters.roleName !== 'All') {
      params.roleName = filters.roleName;
    }
    if (filters.isActive !== undefined && filters.isActive !== 'All' && filters.isActive !== '') {
      params.isActive = String(filters.isActive) === 'true';
    }
    if (filters.page != null) {
      params.page = Math.max(1, Number(filters.page) || 1);
    }
    if (filters.pageSize != null) {
      params.pageSize = Math.min(100, Math.max(1, Number(filters.pageSize) || 10));
    }

    const response = await axiosInstance.get('/superadmin/users', { params });
    const data = response.data;
    const users = Array.isArray(data?.data) ? data.data : [];
    const meta = data?.meta || {
      total: users.length,
      page: params.page || 1,
      pageSize: params.pageSize || 10,
      totalPages: Math.max(1, Math.ceil(users.length / (params.pageSize || 10))),
    };

    return {
      users,
      meta,
      message: data?.message || `${users.length} user(s) found.`,
      raw: data,
    };
  },

  /**
   * 2. Get user by ID
   * GET /superadmin/users/:id
   * @param {string|number} id
   * @returns {Promise<Object>} user object
   */
  getUserById: async (id) => {
    const response = await axiosInstance.get(`/superadmin/users/${encodeURIComponent(id)}`);
    return response.data?.data || response.data;
  },

  /**
   * 3. Update user
   * PUT /superadmin/users/:id
   * @param {string|number} id
   * @param {Object} payload - { username, email }
   * @returns {Promise<Object>} updated user
   */
  updateUser: async (id, { username, email }) => {
    const response = await axiosInstance.put(`/superadmin/users/${encodeURIComponent(id)}`, {
      username: username?.trim(),
      email: email?.trim(),
    });
    return response.data;
  },

  /**
   * 4. Activate / deactivate user
   * PATCH /superadmin/users/:id/status
   * @param {string|number} id
   * @param {boolean} isActive
   * @returns {Promise<Object>}
   */
  setUserActive: async (id, isActive) => {
    const response = await axiosInstance.patch(`/superadmin/users/${encodeURIComponent(id)}/status`, {
      isActive: Boolean(isActive),
    });
    return response.data;
  },

  /**
   * 5. Lock / unlock user
   * PATCH /superadmin/users/:id/lock
   * @param {string|number} id
   * @param {boolean} isLocked
   * @returns {Promise<Object>}
   */
  setUserLock: async (id, isLocked) => {
    const response = await axiosInstance.patch(`/superadmin/users/${encodeURIComponent(id)}/lock`, {
      isLocked: Boolean(isLocked),
    });
    return response.data;
  },

  /**
   * 6. Reset password
   * PATCH /superadmin/users/:id/password
   * @param {string|number} id
   * @param {string} newPassword
   * @returns {Promise<Object>}
   */
  resetPassword: async (id, newPassword) => {
    const response = await axiosInstance.patch(`/superadmin/users/${encodeURIComponent(id)}/password`, {
      newPassword,
    });
    return response.data;
  },

  /**
   * 7. Delete user
   * DELETE /superadmin/users/:id
   * @param {string|number} id
   * @returns {Promise<Object>}
   */
  deleteUser: async (id) => {
    const response = await axiosInstance.delete(`/superadmin/users/${encodeURIComponent(id)}`);
    return response.data;
  },
};

export default superAdminUserService;
