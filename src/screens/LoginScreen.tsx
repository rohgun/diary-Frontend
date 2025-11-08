import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

type LoginNavigation = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen = () => {
  const navigation = useNavigation<LoginNavigation>();

  const [userId, setUserId] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleLogin = async () => {
    if (!userId || !pw) {
      Alert.alert('아이디와 비밀번호를 입력해주세요.');
      return;
    }

    try {
      const response = await axios.post('https://diary-backend-eyyt.onrender.com/auth/login', {
        user_id: userId,
        password: pw,
      });

      const { access_token, user_id, name, email } = response.data;

      await AsyncStorage.setItem('access_token', access_token);
      await AsyncStorage.setItem('user_id', user_id);
      await AsyncStorage.setItem('name', name);
      await AsyncStorage.setItem('user_email', email);

      Alert.alert('로그인 성공', `${name}님 환영합니다!`);
      navigation.replace('Home', { userId: user_id });
    } catch (error: any) {
      console.error('로그인 실패:', error.response?.data || error.message);
      if (error.response?.data?.detail) {
        Alert.alert('로그인 실패', error.response.data.detail);
      } else {
        Alert.alert('서버 오류', '서버와 연결할 수 없습니다.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <Text style={styles.title}>로그인</Text>

            {/* 아이디 입력 */}
            <TextInput
              placeholder="아이디"
              style={styles.input}
              value={userId}
              onChangeText={setUserId}
              autoCapitalize="none"
              placeholderTextColor="#aaa"
            />

            {/* 비밀번호 입력 */}
            <View style={styles.passwordRow}>
              <TextInput
                placeholder="비밀번호"
                style={styles.passwordInput}
                value={pw}
                onChangeText={setPw}
                secureTextEntry={!showPw}
                placeholderTextColor="#aaa"
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Text style={styles.toggleText}>{showPw ? '가리기' : '보기'}</Text>
              </TouchableOpacity>
            </View>

            {/* 로그인 버튼 */}
            <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
              <Text style={styles.loginText}>로그인</Text>
            </TouchableOpacity>

            {/* 회원가입 / 아이디찾기 / 비밀번호찾기 */}
            <View style={styles.linkContainer}>
              <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                <Text style={styles.signUpLink}>
                  계정이 없으신가요? <Text style={styles.signUpText}>회원가입</Text>
                </Text>
              </TouchableOpacity>

              <View style={styles.findLinks}>
                <TouchableOpacity onPress={() => navigation.navigate('FindId')}>
                  <Text style={styles.findText}>아이디 찾기</Text>
                </TouchableOpacity>
                <Text style={styles.separator}> | </Text>
                <TouchableOpacity onPress={() => navigation.navigate('FindPassword')}>
                  <Text style={styles.findText}>비밀번호 찾기</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#444',
    marginBottom: 36,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    fontSize: 15,
    shadowColor: '#FFB6C1',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 20,
    justifyContent: 'space-between',
    shadowColor: '#FFB6C1',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
  },
  toggleText: {
    fontSize: 13,
    color: '#888',
    marginLeft: 8,
  },
  loginBtn: {
    backgroundColor: '#FFB6C1',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#FF6F91',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  loginText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 17,
  },
  linkContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  signUpLink: {
    color: '#666',
    fontSize: 14,
    marginBottom: 10,
  },
  signUpText: {
    color: '#FF6F91',
    fontWeight: '700',
  },
  findLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  findText: {
    fontSize: 14,
    color: '#888',
  },
  separator: {
    fontSize: 14,
    color: '#ccc',
    marginHorizontal: 6,
  },
});
