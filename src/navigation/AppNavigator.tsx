import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FindIdScreen from '../screens/FindIdScreen';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import DiaryScreen from '../screens/DiaryScreen';
import DiaryListScreen from '../screens/DiaryListScreen';
import DiaryResultScreen from '../screens/DiaryResultScreen';
import DiaryDetailScreen from '../screens/DiaryDetailScreen';
import DiaryEditScreen from '../screens/DiaryEditScreen';
import StatsScreen from '../screens/StatsScreen';
import FindPasswordScreen from '../screens/FindPasswordScreen';
// ===== 백엔드 응답 타입 정의 =====
export type EmotionDetail = { label: string; emoji: string };
export type RiskLevel = 'none' | 'mild' | 'moderate' | 'high';
export type RiskResource = { label: string; tel?: string; url?: string };

export type AnalysisResult = {
  analyzed_emotion: EmotionDetail;
  reason: string;
  score: number;        // 1~10
  feedback: string;
  risk_level?: RiskLevel;
  risk_resources?: RiskResource[];
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  SignUp: undefined;
  Home: undefined;
  Diary: undefined;
  FindId: undefined;
  FindPassword: undefined;
  DiaryList: undefined;
  DiaryResultScreen: { result: AnalysisResult };   // ✅ 핵심: 결과 응답 구조 반영
  DiaryDetailScreen: { diaryId: string };
  DiaryEditScreen: { diary: any };
  GraphScreen: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="FindId" component={FindIdScreen} options={{ title: '아이디 찾기' }} />
      <Stack.Screen name="FindPassword" component={FindPasswordScreen} options={{ title: '비밀번호 재설정' }} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Diary" component={DiaryScreen} />
      <Stack.Screen name="DiaryList" component={DiaryListScreen} options={{ title: '📖 내가 쓴 일기' }} />
      <Stack.Screen name="DiaryDetailScreen" component={DiaryDetailScreen} options={{ title: '일기 상세' }} />
      <Stack.Screen name="DiaryEditScreen" component={DiaryEditScreen} options={{ title: '✏️ 일기 수정' }} />
      <Stack.Screen name="DiaryResultScreen" component={DiaryResultScreen} />
      <Stack.Screen name="GraphScreen" component={StatsScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;

