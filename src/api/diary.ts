// api/diary.ts
import api from './index';

interface Emotion { label: string; emoji: string; }
interface DiaryData { date: string; text: string; emotion: Emotion; }

// 생성
export const postDiary = async (diary: DiaryData) => {
  const { data } = await api.post('/diary/diary', diary);
  return data;
};

// 수정
export const updateDiary = async (diaryId: string, diary: DiaryData) => {
  const { data } = await api.put(`/diary/diary/${encodeURIComponent(diaryId)}`, diary);
  return data;
};

// 삭제  ✅ /diary/diary/{id} 로 맞춤
export const deleteDiary = async (diaryId: string) => {
  const { data } = await api.delete(`/diary/diary/${encodeURIComponent(diaryId)}`);
  return data;
};
