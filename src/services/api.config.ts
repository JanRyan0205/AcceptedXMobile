// API Configuration
// Update these values with your backend URL

export const API_CONFIG = {
  // For local development on Android Emulator, use 10.0.2.2
  // For local development on iOS Simulator, use localhost
  // For physical devices on same network, use your computer's IP address

  // Example configurations:
  // LOCAL_ANDROID: 'http://10.0.2.2:8000/api',
  // LOCAL_IOS: 'http://localhost:8000/api',
  // LOCAL_NETWORK: 'http://192.168.1.100:8000/api',
  // PRODUCTION: 'https://your-production-api.com/api',

  // BackendLogoLife runs on port 8000 with /api prefix
  BASE_URL: 'http://10.0.2.2:8000/api', // Android Emulator -> BackendLogoLife

  // If testing on iOS Simulator, use: 'http://localhost:8000/api'
  // If testing on physical device, use your computer's IP: 'http://YOUR_IP:8000/api'
};

export default API_CONFIG;
