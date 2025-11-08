// src/screens/FindPasswordScreen.tsx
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

const FindPasswordScreen: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleFindPassword = async () => {
    if (!name || !email || !newPassword) {
      Alert.alert('모든 정보를 입력해주세요.');
      return;
    }

    try {
      const res = await axios.post(`${BASE_URL}/auth/find-password`, {
        name,
        email,
        new_password: newPassword,
      });
      Alert.alert('✅ 성공', res.data.message);
    } catch (error: any) {
      console.error('비밀번호 찾기 오류:', error.response?.data || error.message);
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
        <Text style={styles.title}>🔑 비밀번호 재설정</Text>

        <TextInput
          style={styles.input}
          placeholder="이름"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="가입한 이메일"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="새 비밀번호"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleFindPassword}>
          <Text style={styles.buttonText}>비밀번호 재설정</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default FindPasswordScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9FB' },
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#FF6F91', textAlign: 'center', marginBottom: 24 },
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
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
