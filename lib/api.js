import axios from 'axios';

// ⬇⬇⬇ CHANGE THIS
const API_BASE = "https://tenant-guard-api-production.up.railway.app";

const api = axios.create({
  baseURL: 'http://192.168.0.12:4000',
  //baseURL: 'https://tenant-guard-api-production.up.railway.app',
  timeout: 10000, // safety
});


// helper to attach auth
export async function authApi(token) {
  return axios.create({
    baseURL: API_BASE,
    timeout: 10000,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export default api;
