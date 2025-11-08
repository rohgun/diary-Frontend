// src/screens/FindIdScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import axios from 'axios';

const BASE_URL = 'https://diary-backend-eyyt.onrender.com';

const FindIdScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [foundId, setFoundId] = useState<string | null>(null);

  // ✅ 아이디 찾기 요청
  const handleFindId = async () => {
    if (!email) {
      Alert.alert('이메일을 입력해주세요.');
      return;
    }

    try {
      const res = await axios.post(`${BASE_URL}/auth/find-id`, { email });
      setFoundId(res.data.user_id);
    } catch (error: any) {
      console.error('아이디 찾기 오류:', error.response?.data || error.message);
      if (error.response?.data?.detail) {
        Alert.alert('실패', error.response.data.detail);
      } else {
        Alert.alert('서버 오류', '다시 시도해주세요.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>🔎 아이디 찾기</Text>

        {/* 이메일 입력 */}
        <TextInput
          style={styles.input}
          placeholder="가입한 이메일을 입력하세요"
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        {/* 버튼 */}
        <TouchableOpacity style={styles.button} onPress={handleFindId}>
          <Text style={styles.buttonText}>아이디 찾기</Text>
        </TouchableOpacity>

        {/* 결과 */}
        {foundId && (
          <View style={styles.resultBox}>
            <Text style={styles.resultText}>✅ 아이디: {foundId}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default FindIdScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB',
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FF6F91',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#FFB6C1',
  },
  button: {
    backgroundColor: '#FF6F91',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#FFD6E0',
    borderRadius: 12,
    alignItems: 'center',
  },
  resultText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});
