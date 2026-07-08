import axios from 'axios';
import Constants from 'expo-constants';

// Dynamically determine backend URL based on host address (critical for Expo Go testing on physical phones)
let host = 'localhost';
const hostUri = Constants.expoConfig?.hostUri || '';

if (hostUri) {
  host = hostUri.split(':')[0];
}

const BASE_URL = host === 'localhost' 
  ? 'http://localhost:5000/api/v1' 
  : `http://${host}:5000/api/v1`;

console.log('[API] Initializing Axios Client with base URL:', BASE_URL);

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Configure client instance default token setter
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export default api;
export { BASE_URL };
