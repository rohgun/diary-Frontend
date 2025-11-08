// screens/DiaryEditScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { updateDiary } from '../api/diary';

type DiaryEditRouteProp = RouteProp<RootStackParamList, 'DiaryEditScreen'>;

const DiaryEditScreen: React.FC = () => {
  const route = useRoute<DiaryEditRouteProp>();
  const navigation = useNavigation();
  const { diary } = route.params;

  const [text, setText] = useState(diary.text);

  const handleUpdate = async () => {
    if (!text.trim()) {
      Alert.alert('입력 필요', '일기 내용을 입력해 주세요.');
      return;
    }

    try {
      // ✅ 서버 스펙 맞춰서 PUT /diary/diary/{id}
      await updateDiary(diary.id, {
        date: diary.date,
        emotion: diary.emotion, // 기존 감정 그대로 유지
        text: text.trim(),
      });

      Alert.alert('수정 완료', '일기가 성공적으로 수정되었습니다.');
      navigation.goBack();
    } catch (error: any) {
      console.error('수정 오류:', error?.response?.data || error?.message);
      Alert.alert('수정 실패', error?.response?.data?.detail ?? '서버 오류가 발생했습니다.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>✏️ 일기 수정</Text>

          <TextInput
            value={text}
            onChangeText={setText}
            multiline
            style={styles.textInput}
            placeholder="수정할 내용을 입력하세요..."
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleUpdate}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>저장하기</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default DiaryEditScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9FB',
  },
  container: {
    flexGrow: 1,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6F91',
    marginBottom: 20,
  },
  textInput: {
    minHeight: 220,
    borderWidth: 1,
    borderColor: '#FFB6C1',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  saveButton: {
    backgroundColor: '#FF6F91',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
