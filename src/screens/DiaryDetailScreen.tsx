// screens/DiaryDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ActivityIndicator, Alert, ScrollView, TouchableOpacity,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { deleteDiary } from '../api/diary';
import api from '../api'; // ✅ axios 인스턴스 사용(토큰 자동 첨부)

type DiaryDetailRouteProp = RouteProp<RootStackParamList, 'DiaryDetailScreen'>;

interface EmotionDetail { label: string; emoji: string; }
interface DiaryItem {
  id: string;
  date: string;
  text: string;
  emotion: EmotionDetail;
  analyzed_emotion: EmotionDetail;
  reason: string;
  score: number;
  feedback: string;
}

const DiaryDetailScreen: React.FC = () => {
  const route = useRoute<DiaryDetailRouteProp>();
  const navigation = useNavigation();
  const { diaryId } = route.params;

  const [diary, setDiary] = useState<DiaryItem | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDiaryDetail = async () => {
    try {
      const url = `/diary/diary/${encodeURIComponent(diaryId)}`; // ✅ Swagger 기준
      console.log('[DiaryDetail] GET', url);
      const { data } = await api.get<DiaryItem>(url);
      setDiary(data);
    } catch (error: any) {
      console.error('상세 불러오기 실패:', error?.response?.data || error.message);
      Alert.alert('불러오기 실패', error?.response?.data?.detail ?? '서버 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiaryDetail();
  }, [diaryId]);

  const handleDelete = async () => {
    Alert.alert('삭제 확인', '정말 이 일기를 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDiary(diaryId); // ✅ /diary/diary/{id} 로 호출됨
            Alert.alert('삭제 완료', '일기가 삭제되었습니다.');
            navigation.goBack();
          } catch (error: any) {
            console.error('삭제 오류:', error?.response?.data || error.message);
            Alert.alert('삭제 실패', error?.response?.data?.detail ?? '서버 오류가 발생했습니다.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (!diary) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.errorText}>일기를 불러올 수 없습니다.</Text>
      </SafeAreaView>
    );
  }

  const dateLabel = new Date(diary.date).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* 상단 감정 카드 */}
        <View style={styles.headerCard}>
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.emoji}>
            {diary.analyzed_emotion?.emoji ?? diary.emotion?.emoji}
          </Text>
          <Text style={styles.label}>
            {diary.analyzed_emotion?.label ?? diary.emotion?.label}
          </Text>
        </View>

        {/* 일기 내용 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>📝 일기 내용</Text>
          <Text style={styles.sectionText}>{diary.text}</Text>
        </View>

        {/* 분석 근거 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🧠 분석 근거</Text>
          <Text style={styles.sectionText}>{diary.reason}</Text>
        </View>

        {/* 피드백 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🌱 피드백</Text>
          <Text style={styles.sectionText}>{diary.feedback}</Text>
        </View>

        {/* 점수 */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>📊 점수</Text>
          <Text style={styles.scoreText}>{diary.score} / 10</Text>
        </View>

        {/* 수정 / 삭제 */}
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('DiaryEditScreen' as never, { diary } as never)}
        >
          <Text style={styles.editButtonText}>✏️ 수정하기</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>🗑️ 삭제하기</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DiaryDetailScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9FB' },
  container: { padding: 20, paddingBottom: 40 },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#FFB6C1',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  date: { color: '#888', fontSize: 15, marginBottom: 6 },
  emoji: { fontSize: 60, marginBottom: 6 },
  label: { fontSize: 20, fontWeight: '700', color: '#FF6F91' },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  sectionTitle: { fontSize: 16, color: '#FF8FAB', fontWeight: '600', marginBottom: 8 },
  sectionText: { fontSize: 15, color: '#333', lineHeight: 22 },
  scoreCard: { backgroundColor: '#FFD6E0', borderRadius: 16, padding: 20, alignItems: 'center', marginTop: 8 },
  scoreLabel: { fontSize: 16, color: '#555', marginBottom: 6 },
  scoreText: { fontSize: 22, fontWeight: '700', color: '#FF6F91' },
  editButton: { marginTop: 20, backgroundColor: '#FFB347', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  editButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  deleteButton: { marginTop: 12, backgroundColor: '#FF6F91', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  deleteButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  errorText: { color: '#f87171', textAlign: 'center', fontSize: 16, marginTop: 20 },
});
