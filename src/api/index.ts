// api/index.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const instance = axios.create({
  baseURL: 'https://diary-backend-eyyt.onrender.com', // ✅ 실제 서버 IP로 수정
});

// 요청 보낼 때 토큰 자동으로 헤더에 추가
instance.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default instance;
