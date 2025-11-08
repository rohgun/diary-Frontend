import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ImageBackground,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LinearGradient } from 'expo-linear-gradient';

// 감정 탭 (백엔드와 라벨 일치)
const EMOTION_TABS = [
  { label: '행복', emoji: '😊' },
  { label: '슬픔', emoji: '😢' },
  { label: '분노', emoji: '😡' },
  { label: '중립', emoji: '😐' },
];

const API_BASE = 'https://diary-backend-eyyt.onrender.com'; // 필요시 .env에서 관리

const DiaryScreen = () => {
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [isWriting, setIsWriting] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const hoursAgo = 18; // UI 표시용 데모 값

  const handleAnalyze = async () => {
    if (text.trim().length < 15) {
      Alert.alert('작성 불가', '일기를 15자 이상 작성해주세요.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('access_token');
      if (!token) {
        Alert.alert('로그인이 필요합니다.');
        return;
      }

      // 선택된 이모지로부터 라벨/이모지 결정
      const selected =
        EMOTION_TABS.find((t) => t.emoji === selectedEmotion) ??
        { label: '중립', emoji: '😐' };

      // 날짜는 전체 ISO로 전달 (백엔드가 datetime으로 정규화)
      const payload = {
        date: new Date().toISOString(),
        text,
        emotion: {
          label: selected.label,
          emoji: selected.emoji,
        },
      };

      const response = await axios.post(
        `${API_BASE}/diary/diary`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = response.data; // 백엔드 DiaryResponse
      Alert.alert('일기 저장 성공!', 'AI 분석 결과를 확인해보세요.');
      navigation.navigate('DiaryResultScreen', { result });
    } catch (error: any) {
      console.error('일기 저장 실패:', error.response?.data || error.message);
      const msg =
        error?.response?.data?.detail ??
        '서버 오류가 발생했습니다.';
      Alert.alert('저장 실패', String(msg));
    }
  };

  return (
    <LinearGradient colors={['#FFF9FB', '#FFF0F5']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.questionText}>🌸 오늘 하루 어땠나요?</Text>

          {/* 감정 선택 */}
          <View style={styles.tabRow}>
            {EMOTION_TABS.map((tab) => (
              <TouchableOpacity
                key={tab.label}
                style={[
                  styles.tabButton,
                  selectedEmotion === tab.emoji && styles.selectedTab,
                ]}
                onPress={() => setSelectedEmotion(tab.emoji)}
                activeOpacity={0.85}
              >
                <Text style={styles.emoji}>{tab.emoji}</Text>
                <Text style={styles.tabLabel}>{tab.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 일기 작성 카드 */}
          <ImageBackground
            source={require('../assets/diary-background-light.png')}
            style={styles.writeCard}
            imageStyle={styles.writeCardImage}
          >
            {isWriting ? (
              <TextInput
                style={styles.textInput}
                multiline
                placeholder="오늘 하루를 기록해보세요 (15자 이상)"
                value={text}
                onChangeText={setText}
                placeholderTextColor="#888"
              />
            ) : (
              <TouchableOpacity
                style={styles.writeButton}
                onPress={() => setIsWriting(true)}
                activeOpacity={0.9}
              >
                <Text style={styles.writeButtonText}>✨ Write</Text>
              </TouchableOpacity>
            )}
          </ImageBackground>

          {/* 어제 이후 몇 시간 */}
          <View style={styles.gradientCard}>
            <Text style={styles.characterTime}>⏰ 어제로부터 {hoursAgo}시간 전</Text>
          </View>

          {/* 하단 버튼 (좌우 배치) */}
          <View style={styles.bottomButtons}>
            {/* 홈 버튼 */}
            <LinearGradient
              colors={['#FFD6E0', '#FFB6C1']}
              style={[styles.actionButton, { marginRight: 8 }]}
            >
              <TouchableOpacity
                style={styles.buttonInner}
                onPress={() => navigation.navigate('Home')}
                activeOpacity={0.9}
              >
                <Text style={styles.buttonText}>🏠 홈으로</Text>
              </TouchableOpacity>
            </LinearGradient>

            {/* 저장 버튼 */}
            <LinearGradient
              colors={['#A7B5FF', '#7C8EFF']}
              style={[styles.actionButton, { marginLeft: 8 }]}
            >
              <TouchableOpacity
                style={styles.buttonInner}
                onPress={handleAnalyze}
                activeOpacity={0.9}
              >
                <Text style={styles.buttonText}>📊 일기 저장</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default DiaryScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 20, paddingBottom: 100 },
  questionText: {
    color: '#333',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  tabRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24 },
  tabButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.8)',
    width: 70,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedTab: { backgroundColor: '#FFDEE9' },
  emoji: { fontSize: 28 },
  tabLabel: { color: '#444', fontSize: 13, marginTop: 4 },
  writeCard: {
    height: 260,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    paddingHorizontal: 12,
  },
  writeCardImage: { resizeMode: 'cover', opacity: 0.6 },
  writeButton: {
    backgroundColor: '#FFDEE9',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 30,
  },
  writeButtonText: {
    color: '#FF6F91',
    fontWeight: '700',
    fontSize: 16,
  },
  textInput: {
    flex: 1,
    width: '100%',
    textAlignVertical: 'top',
    padding: 16,
    fontSize: 15,
    color: '#333',
    lineHeight: 24,
  },
  gradientCard: {
    backgroundColor: '#FFF0F5',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
  },
  characterTime: {
    color: '#444',
    fontSize: 15,
    fontWeight: '500',
  },
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    borderRadius: 32,
    overflow: 'hidden',
  },
  buttonInner: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
