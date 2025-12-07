import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { PALETTE } from '../theme/colors';

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!username || !email || !password || !passwordConfirm) {
      Alert.alert('오류', '모든 항목 입력');
      return;
    }
    if (password !== passwordConfirm) {
      Alert.alert('오류', '비밀번호 불일치');
      return;
    }
    setLoading(true);
    try {
      await register(username, email, password);
      Alert.alert('성공', '회원가입 완료');
      navigation.replace('Login');
    } catch (e) {
      Alert.alert('실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>회원가입</Text>
      <TextInput
        placeholder="사용자명"
        placeholderTextColor={PALETTE.muted}
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        autoCapitalize="none"
      />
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
      <TextInput
        placeholder="비밀번호 확인"
        placeholderTextColor={PALETTE.muted}
        value={passwordConfirm}
        onChangeText={setPasswordConfirm}
        style={styles.input}
        secureTextEntry
      />
      <TouchableOpacity style={styles.buttonMain} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>회원가입</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>이미 계정 있음? 로그인</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex:1, justifyContent:'center', paddingHorizontal:26, backgroundColor: PALETTE.background },
  title: { fontSize:30, fontWeight:'700', marginBottom:34, textAlign:'center', color: PALETTE.text },
  input: {
    borderWidth:1,
    borderColor: PALETTE.border,
    backgroundColor: PALETTE.card,
    borderRadius:14,
    paddingHorizontal:18,
    paddingVertical:15,
    fontSize:16,
    color: PALETTE.text,
    marginBottom:16
  },
  buttonMain: { backgroundColor: PALETTE.mainButton, borderRadius:16, paddingVertical:16, alignItems:'center', marginBottom:14 },
  buttonText: { color:'#fff', fontSize:17, fontWeight:'700' },
  link: { color: PALETTE.mainButton, fontSize:15, fontWeight:'600', textAlign:'center', marginTop:2 }
});

export default RegisterScreen;