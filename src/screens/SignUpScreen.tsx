import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';

const SignUpScreen = () => {
  const navigation = useNavigation();

  const [name, setName] = useState('');
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pwCheck, setPwCheck] = useState('');
  const [agree, setAgree] = useState(false);

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePassword = (pw: string) =>
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,15}$/.test(pw);

  const handleSubmit = async () => {
    if (!name || !userId || !email || !pw || !pwCheck) {
      Alert.alert('모든 항목을 입력해주세요.');
      return;
    }

    if (userId.length < 3) {
      Alert.alert('아이디는 3자 이상이어야 합니다.');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('올바른 이메일 형식을 입력해주세요.');
      return;
    }

    if (!validatePassword(pw)) {
      Alert.alert('비밀번호는 8~15자의 영문, 숫자, 특수문자를 포함해야 합니다.');
      return;
    }

    if (pw !== pwCheck) {
      Alert.alert('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (!agree) {
      Alert.alert('개인정보처리방침에 동의해주세요.');
      return;
    }

    try {
      await axios.post('https://diary-backend-eyyt.onrender.com/auth/signup', {
  user_id: userId,
  name,
  email,
  password: pw,
});


      Alert.alert('회원가입 성공', '이제 로그인할 수 있어요!');
      navigation.replace('Login');
    } catch (error: any) {
      console.error('회원가입 오류:', error.response?.data || error.message);
      if (error.response?.data?.detail) {
        Alert.alert('회원가입 실패', error.response.data.detail);
      } else {
        Alert.alert('회원가입 실패', '서버와의 연결에 실패했습니다.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← 뒤로가기</Text>
        </TouchableOpacity>

        <Text style={styles.title}>회원가입</Text>

        <TextInput
          placeholder="이름을 입력하세요"
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="아이디를 입력하세요"
          style={styles.input}
          value={userId}
          onChangeText={setUserId}
          autoCapitalize="none"
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="이메일을 입력하세요"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="비밀번호 (8~15자, 특수문자 포함)"
          style={styles.input}
          value={pw}
          onChangeText={setPw}
          secureTextEntry
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="비밀번호 확인"
          style={styles.input}
          value={pwCheck}
          onChangeText={setPwCheck}
          secureTextEntry
          placeholderTextColor="#aaa"
        />

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setAgree(!agree)}
        >
          <View style={[styles.checkbox, agree && styles.checkboxChecked]}>
            {agree && <Text style={styles.checkText}>✓</Text>}
          </View>
          <Text style={styles.policyText}>개인정보처리방침에 동의합니다</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.signUpBtn} onPress={handleSubmit}>
          <Text style={styles.signUpText}>회원가입 완료</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB', // 🌸 파스텔 핑크 배경
  },
  container: {
    padding: 24,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  backText: {
    color: '#888',
    fontSize: 15,
  },
  title: {
  fontSize: 22,         
  fontWeight: '600',     // 🔽 700 → 600, 덜 무겁게
  marginBottom: 24,
  color: '#FFB6C1',         // 🔽 진한 검정 → 은은한 다크그레이
  textAlign: 'center',
  letterSpacing: 0.5,    // 🔥 글자 간격 조금 줘서 부드럽게
},
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    fontSize: 15,
    shadowColor: '#FFB6C1',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: '#FFB6C1',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
  },
  checkboxChecked: {
    backgroundColor: '#FFB6C1',
  },
  checkText: {
    fontSize: 13,
    color: '#fff',
  },
  policyText: {
    fontSize: 13,
    color: '#555',
  },
  signUpBtn: {
    backgroundColor: '#FFB6C1',
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#FF6F91',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  signUpText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
