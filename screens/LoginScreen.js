import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { PALETTE } from '../theme/colors';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('오류', '이메일과 비밀번호 입력');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      navigation.replace('Home');
    } catch (e) {
      Alert.alert('실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>로그인</Text>
      <TextInput
        placeholder="이메일"
        placeholderTextColor={PALETTE.muted}
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        placeholder="비밀번호"
        placeholderTextColor={PALETTE.muted}
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />
      <TouchableOpacity style={styles.buttonMain} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>로그인</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>계정이 없나요? 회원가입</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 26, backgroundColor: PALETTE.background },
  title: { fontSize: 30, fontWeight: '700', marginBottom: 34, textAlign: 'center', color: PALETTE.text },
  input: {
    borderWidth: 1,
    borderColor: PALETTE.border,
    backgroundColor: PALETTE.card,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 15,
    fontSize: 16,
    color: PALETTE.text,
    marginBottom: 16
  },
  buttonMain: { backgroundColor: PALETTE.mainButton, borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginBottom: 14 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  link: { color: PALETTE.mainButton, fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 4 }
});

export default LoginScreen;