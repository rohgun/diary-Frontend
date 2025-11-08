// src/screens/HomeScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import api from '../api/index';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [userName, setUserName] = useState<string | null>(null);

  // 로그인한 유저 정보 불러오기
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const storedName = await AsyncStorage.getItem('name');
        if (storedName) setUserName(storedName);
      } catch (error) {
        console.error('🔴 유저 정보를 불러오는 데 실패했습니다:', error);
      }
    };

    loadUserInfo();
  }, []);

  // 로그아웃
  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['userId', 'name', 'email', 'access_token']);
      Alert.alert('로그아웃 되었습니다.');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' as never }],
      });
    } catch (error) {
      console.error('🔴 로그아웃 실패:', error);
    }
  };

  // 회원 탈퇴
  const handleDeleteAccount = () => {
    Alert.alert(
      "회원 탈퇴 확인",
      "정말로 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.",
      [
        { text: "취소", style: "cancel" },
        {
          text: "삭제",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete("/auth/delete-account");
              await AsyncStorage.multiRemove(['userId', 'name', 'email', 'access_token']);
              Alert.alert("탈퇴 완료", "계정이 성공적으로 삭제되었습니다.");
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' as never }],
              });
            } catch (error: any) {
              console.error("🔴 회원 탈퇴 오류:", error.response?.data || error.message);
              Alert.alert("탈퇴 실패", "서버 오류가 발생했습니다.");
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <Text style={styles.userText}>
          👤 {userName ? `${userName}님, 환영해요!` : '로그인 정보를 불러오는 중...'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logoutText}>🚪 로그아웃</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDeleteAccount}>
            <Text style={styles.deleteText}>🗑️ 탈퇴</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 메인 컨테이너 */}
      <View style={styles.container}>
        {/* 감정일기 타이틀 + 로고 */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>감정일기</Text>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
        </View>

        <Text style={styles.subtitle}>오늘 나의 마음은 어떤 모습일까요?</Text>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.menuButton, styles.pinkButton]}
            onPress={() => navigation.navigate('Diary' as never)}
          >
            <Text style={styles.menuText}>✍️ 오늘 일기 쓰기</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.blueButton]}
            onPress={() => navigation.navigate('DiaryList' as never)}
          >
            <Text style={styles.menuText}>📖 내가 쓴 일기 보기</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.yellowButton]}
            onPress={() => navigation.navigate('GraphScreen' as never)}
          >
            <Text style={styles.menuText}>📊 감정 통계 보기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB', // 🌸 전체 배경 파스텔 톤
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: '#FFE4EC', // 💗 헤더 파스텔 핑크
  },
  userText: {
    color: '#444',
    fontSize: 14,
    fontWeight: '500',
  },
  logoutText: {
    color: '#FF6F91',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteText: {
    color: '#d11a2a', // 🔴 빨간색 계열
    fontSize: 14,
    fontWeight: '700',
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6F91',
    marginRight: 10,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    opacity: 0.95,
    borderRadius: 60,
    overflow: 'hidden',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 36,
    textAlign: 'center',
  },
  buttonGroup: {
    width: '100%',
    gap: 18,
  },
  menuButton: {
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    shadowColor: '#aaa',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  pinkButton: {
    backgroundColor: '#FFD6E0', // 파스텔 핑크
  },
  blueButton: {
    backgroundColor: '#C1EFFF', // 파스텔 블루
  },
  yellowButton: {
    backgroundColor: '#FFF3B0', // 파스텔 옐로우
  },
  menuText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});
