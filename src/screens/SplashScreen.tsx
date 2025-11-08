import React from 'react';
import {
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const SplashScreen = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      {/* 로고 + 파스텔 원형 배경 */}
      <View style={styles.logoWrapper}>
        <View style={styles.logoBackground} />
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
        />
      </View>

      {/* 태그라인 */}
      <Text style={styles.tagline}>당신의 감정을 기록하세요</Text>

      {/* 회원가입 버튼 */}
      <TouchableOpacity
        style={styles.signUpButton}
        onPress={() => navigation.navigate('SignUp' as never)}
      >
        <Text style={styles.signUpButtonText}>회원가입</Text>
      </TouchableOpacity>

      {/* 로그인 링크 */}
      <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
        <Text style={styles.loginLink}>
          이미 계정이 있으신가요? <Text style={styles.loginText}>로그인</Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9FB', // 🌸 밝은 파스텔 배경
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoWrapper: {
    position: 'relative',
    marginBottom: 50, // 🔧 로고와 글자 간격 넉넉히 (겹침 방지)
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoBackground: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FFE4EC', // 💗 로고 뒤에 파스텔 원형 버블
    opacity: 0.6,
    position: 'absolute',
  },
  logo: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    opacity: 0.95,
    borderRadius: 60,
    overflow: 'hidden', // 로고도 살짝 투명하게
  },
  tagline: {
    fontSize: 20, // 조금 크게
    fontWeight: '600',
    color: '#FF6F91', // 글자 색 진하게
    marginBottom: 40, // 버튼과 간격
    textAlign: 'center',
    textShadowColor: 'rgba(255, 182, 193, 0.4)', // 글자가 더 잘 보이게 그림자
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  signUpButton: {
    backgroundColor: '#FFB6C1',
    paddingVertical: 14,
    paddingHorizontal: 64,
    borderRadius: 32,
    marginBottom: 20,
    shadowColor: '#FFB6C1',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  signUpButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  loginLink: {
    color: '#888',
    fontSize: 14,
  },
  loginText: {
    color: '#FF6F91',
    fontWeight: '700',
  },
});
