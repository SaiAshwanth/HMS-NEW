// Mock authentication service
export const authService = {
  login: async (email, password, role) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Mock validation
        if (email && password) {
          resolve({
            user: { email, role, name: 'Demo User' },
            token: 'mock-jwt-token-12345',
            message: `Successfully logged in as ${role}`
          });
        } else {
          reject(new Error('Invalid email or password'));
        }
      }, 1000); // simulate network delay
    });
  }
};