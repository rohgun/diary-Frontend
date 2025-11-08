import api from './index';

// ✅ 회원 탈퇴 API
export const deleteAccount = async () => {
  const response = await api.delete('/delete-account');
  return response.data;
};
