// src/screens/DiaryResultScreen.tsx

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';

// -------- Types (백엔드 응답과 맞춤) --------
type EmotionDetail = { label: string; emoji: string };
type RiskLevel = 'none' | 'mild' | 'moderate' | 'high';
type RiskResource = { label: string; tel?: string; url?: string };

type AnalysisResult = {
  analyzed_emotion: EmotionDetail;
  reason: string;
  score: number; // 1~10
  feedback: string;
  risk_level?: RiskLevel;
  risk_resources?: RiskResource[];
};

type DiaryResultScreenRouteProp = RouteProp<RootStackParamList, 'DiaryResultScreen'>;
type DiaryResultScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'DiaryResultScreen'
>;

const DiaryResultScreen = () => {
  const route = useRoute<DiaryResultScreenRouteProp>();
  const navigation = useNavigation<DiaryResultScreenNavigationProp>();
  const { result } = route.params;

  const {
    analyzed_emotion,
    reason,
    score,
    feedback,
    risk_level = 'none',
    risk_resources = [],
  } = result as AnalysisResult;

  // 빈 링크/전화 제거 (액션 없는 항목 숨김)
  const cleanedResources = (risk_resources || []).filter(
    (r) => r.tel || (r.url && r.url.trim().length > 0)
  );

  // 위험도 스타일/라벨 맵핑
  const riskMeta = useMemo(() => {
    switch (risk_level) {
      case 'high':
        return { label: '높음', colors: ['#FF6B6B', '#FF4D4D'], text: '#fff' };
      case 'moderate':
        return { label: '중간', colors: ['#FFAF6D', '#FF9640'], text: '#fff' };
      case 'mild':
        return { label: '낮음', colors: ['#FFD166', '#F4BE49'], text: '#5a3d00' };
      default:
        return { label: '안정', colors: ['#B7F0AD', '#8AE68A'], text: '#0f5c1f' };
    }
  }, [risk_level]);

  const scorePct = Math.min(100, Math.max(0, (Number(score) || 0) * 10));

  const openTel = (tel: string) => {
    try {
      const url = `tel:${tel}`;
      Linking.openURL(url);
    } catch {
      Alert.alert('연결 실패', '전화 연결을 시작할 수 없어요.');
    }
  };

  const openUrl = (url: string) => {
    try {
      const fixed = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      Linking.openURL(fixed);
    } catch {
      Alert.alert('열기 실패', '링크를 열 수 없어요.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>📊 감정 분석 결과</Text>

        {/* 결과 카드 */}
        <View style={styles.resultCard}>
          <Text style={styles.emoji}>{analyzed_emotion.emoji}</Text>
          <Text style={styles.label}>{analyzed_emotion.label}</Text>

          {/* 위험도 배지 */}
          <LinearGradient colors={riskMeta.colors} style={styles.riskBadge}>
            <Text style={[styles.riskBadgeText, { color: riskMeta.text }]}>
              위험도 · {riskMeta.label}
            </Text>
          </LinearGradient>

          {/* 점수 바 */}
          <View style={styles.scoreWrap}>
            <View style={styles.scoreHeader}>
              <Text style={styles.scoreText}>감정 강도</Text>
              <Text style={styles.scoreValue}>{score}/10</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${scorePct}%` }]} />
            </View>
          </View>
        </View>

        {/* 분석 근거 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧠 분석 근거</Text>
          <Text style={styles.sectionText}>{reason}</Text>
        </View>

        {/* 피드백 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌱 피드백</Text>
          <Text style={styles.sectionText}>{feedback}</Text>
        </View>

        {/* 도움 리소스 (risk_resources) */}
        {cleanedResources.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🧯 도움 리소스</Text>
            {cleanedResources.map((r, idx) => {
              const isHotline = !!r.tel;
              const onPress = () => {
                if (r.tel) return openTel(r.tel);
                if (r.url && r.url.trim()) return openUrl(r.url);
              };
              return (
                <TouchableOpacity
                  key={`${r.label}-${idx}`}
                  onPress={onPress}
                  activeOpacity={0.85}
                >
                  <View style={styles.resourceRow}>
                    <Text style={styles.resourceLabel}>{r.label}</Text>
                    {isHotline ? (
                      <Text style={styles.resourceAction}>
                        {Platform.OS === 'ios' ? '전화' : '통화'}
                      </Text>
                    ) : (
                      <Text style={styles.resourceAction}>열기</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
            {(risk_level === 'moderate' || risk_level === 'high') && (
              <Text style={styles.resourceNote}>
                필요하다면 위의 도움 리소스를 바로 이용해 보세요. 혼자 견디지 않아도 돼요.
              </Text>
            )}
          </View>
        )}

        {/* 버튼 그룹 */}
        <View style={styles.buttonGroup}>
          <LinearGradient colors={['#FFD6E0', '#FFB6C1']} style={styles.actionButton}>
            <TouchableOpacity
              style={styles.buttonInner}
              onPress={() => navigation.navigate('Diary')}
            >
              <Text style={styles.buttonText}>📝 다시 작성하기</Text>
            </TouchableOpacity>
          </LinearGradient>

          <LinearGradient colors={['#A7B5FF', '#7C8EFF']} style={styles.actionButton}>
            <TouchableOpacity
              style={styles.buttonInner}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.buttonText}>🏠 홈으로</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DiaryResultScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB',
  },
  container: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    color: '#444',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 24,
  },
  resultCard: {
    backgroundColor: '#E6E6FA',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  label: {
    fontSize: 20,
    fontWeight: '600',
    color: '#444',
    marginBottom: 10,
  },
  riskBadge: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scoreWrap: {
    width: '100%',
    marginTop: 2,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  scoreText: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  progressBarBg: {
    height: 10,
    backgroundColor: '#DCD6F7',
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 10,
    backgroundColor: '#7C8EFF',
    borderRadius: 8,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    color: '#7C8EFF',
    fontWeight: '600',
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  resourceRow: {
    paddingVertical: 10,
    borderBottomColor: '#eee',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resourceLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    paddingRight: 8,
  },
  resourceAction: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7C8EFF',
  },
  resourceNote: {
    marginTop: 10,
    fontSize: 12,
    color: '#666',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 30,
    marginHorizontal: 6,
    overflow: 'hidden',
  },
  buttonInner: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
