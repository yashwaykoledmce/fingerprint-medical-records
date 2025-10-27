const config = {
  // Use environment variable if set, otherwise use localhost for development
  API_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  
  // API endpoints
  endpoints: {
    auth: {
      login: '/api/auth/login',
      signup: '/api/auth/signup',
    },
    patients: {
      base: '/api/patients',
      register: '/api/patients/register',
      match: '/api/patients/match',
    }
  }
};

export default config;
