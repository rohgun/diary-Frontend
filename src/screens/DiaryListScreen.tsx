import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native'; // ✅ focus hook 추가

const BASE_URL = 'https://diary-backend-eyyt.onrender.com';

interface EmotionDetail {
  label: string;
  emoji: string;
}

interface DiaryItem {
  id: string;
  date: string;
  text: string;
  emotion?: EmotionDetail;
  analyzed_emotion?: EmotionDetail;
}

type Props = {
  navigation: any;
};

const DiaryListScreen: React.FC<Props> = ({ navigation }) => {
  const [diaries, setDiaries] = useState<DiaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused(); // ✅ 현재 화면 포커스 여부

  const fetchDiaries = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('access_token');
      if (!token) {
        Alert.alert('로그인이 필요합니다.');
        setLoading(false);
        return;
      }

      const res = await axios.get<DiaryItem[]>(`${BASE_URL}/diary/diary`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDiaries(res.data ?? []);
    } catch (error: any) {
      console.error('일기 불러오기 실패:', error?.response?.data || error?.message);
      Alert.alert('불러오기 실패', '서버 오류가 발생했습니다.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ✅ 화면이 다시 focus 될 때마다 새로고침 (삭제/수정 후 반영됨)
  useEffect(() => {
    if (isFocused) {
      fetchDiaries();
    }
  }, [isFocused, fetchDiaries]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDiaries();
  }, [fetchDiaries]);

  const renderItem = ({ item }: { item: DiaryItem }) => {
    const dateLabel = new Date(item.date).toLocaleDateString('ko-KR', {
      month: 'long',
      day: 'numeric',
    });

    const displayEmoji =
      item?.analyzed_emotion?.emoji ??
      item?.emotion?.emoji ??
      '📝';

    const displayLabel =
      item?.analyzed_emotion?.label ??
      item?.emotion?.label ??
      '기록';

    return (
      <View style={styles.timelineItem}>
        {/* 🟡 타임라인 원 */}
        <View style={styles.timelineLeft}>
          <View style={styles.timelineCircle}>
            <Text style={styles.timelineEmoji}>{displayEmoji}</Text>
          </View>
          <View style={styles.timelineLine} />
        </View>

        {/* 📄 카드 */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('DiaryDetailScreen', { diaryId: item.id })}
          activeOpacity={0.85}
        >
          <Text style={styles.date}>{dateLabel} • {displayLabel}</Text>
          <Text style={styles.content} numberOfLines={3}>
            {item.text}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && diaries.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.title}>📖 내 감정 다이어리</Text>
        <ActivityIndicator size="large" color="#FFB6C1" style={{ marginTop: 20 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>📖 내감정 일기 리스트</Text>

      {diaries.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>아직 작성된 일기가 없어요 ✨</Text>
        </View>
      ) : (
        <FlatList
          data={diaries}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFB6C1" />
          }
        />
      )}
    </SafeAreaView>
  );
};

export default DiaryListScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB', // 🎀 밝은 배경
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF6F91',
    marginBottom: 16,
    textAlign: 'center',
  },
  list: {
    paddingBottom: 40,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 50,
  },
  timelineCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD6E0', // 💖 파스텔 핑크
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineEmoji: {
    fontSize: 20,
  },
  timelineLine: {
    flex: 1,
    width: 3,
    backgroundColor: '#E0E7FF', // 💙 파스텔 블루
    marginTop: -4,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginLeft: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  date: {
    color: '#FF6F91',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  content: {
    color: '#333',
    fontSize: 15,
    lineHeight: 22,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
  },
});
