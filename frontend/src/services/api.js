import axios from 'axios';

// Create Axios Instance
const api = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/,''),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor (JWT token injection)
api.interceptors.request.use(
  (config) => {
    const saved = localStorage.getItem('ciphervault_user');
    if (saved) {
      try{
        const user = JSON.parse(saved);
        if (user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch(err){
        console.error('Invalid token cache',err);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Mock Services for local development if FastAPI is not connected
export const mockServices = {
  getSecurityEvents: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [
      { id: 1, type: 'Blocked IP', severity: 'high', details: 'Brute force attack blocked from 198.51.100.12', time: '10m ago' },
      { id: 2, type: 'Failed Login', severity: 'medium', details: 'Failed login for user admin@ciphervault.io', time: '42m ago' },
      { id: 3, type: 'SQL Injection', severity: 'critical', details: 'SQL Injection detected and sanitized on /api/files/metadata', time: '1h ago' },
      { id: 4, type: 'Honeypot Trigger', severity: 'high', details: 'Unauthorized probe on simulated /wp-admin from 203.0.113.88', time: '3h ago' },
      { id: 5, type: 'Session Revocation', severity: 'low', details: 'Inactive session closed for user user@ciphervault.io', time: '5h ago' }
    ];
  },
  
  getIntrusionStats: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return {
      blockedIps: 184,
      failedLogins: 42,
      sqlInjections: 8,
      bruteForceAttempts: 15,
      honeypotHits: 129
    };
  },

  getSystemStatus: async () => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return {
      encryptionStatus: 'AES-256-GCM Active',
      keyPairStatus: 'Secp256k1 Generated',
      sessionHealth: '100% Secure',
      threatLevel: 'Safe'
    };
  }
};

export default api;
