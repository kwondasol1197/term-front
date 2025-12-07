import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Image, ScrollView } from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { PALETTE } from '../theme/colors';

const EditProfileScreen = ({ navigation }) => {
  const { user, setUser } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setBio(user?.bio || '');
    setProfileImage(user?.profileImage || null);
  }, [user]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 접근 권한 필요');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8, allowsEditing: true });
    if (!res.canceled && res.assets && res.assets.length > 0) setProfileImage(res.assets[0].uri);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const body = { username, email, bio, profileImage };
      const headers = user?.token ? { 'x-auth-token': user.token } : {};
      const res = await axios.put(`${API_URL}/api/users/profile`, body, { headers });
      const updatedUser = res.data.user;
      const newUserData = { ...user, ...updatedUser, token: user?.token };
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('user', JSON.stringify(newUserData));
      } catch {}
      setUser(newUserData);
      Alert.alert('완료', '저장됨');
      navigation.goBack();
    } catch (err) {
      Alert.alert('오류', err.response?.data?.message || '저장 실패');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={{ color: PALETTE.textLight }}>로그인 필요</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>프로필 수정</Text>
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.avatar} />
        ) : (
          <Ionicons name="person-circle" size={100} color={PALETTE.accent} />
        )}
      </TouchableOpacity>

      <Text style={styles.label}>유저네임</Text>
      <TextInput style={styles.input} value={username} onChangeText={setUsername} />

      <Text style={styles.label}>이메일</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" />

      <Text style={styles.label}>소개</Text>
      <TextInput style={[styles.input, styles.multiline]} value={bio} onChangeText={setBio} multiline />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>저장</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 22, backgroundColor: PALETTE.background, minHeight: '100%', alignItems: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PALETTE.background },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 20, color: PALETTE.text },
  imagePicker: { marginBottom: 18 },
  avatar: { width: 120, height: 120, borderRadius: 60 },
  label: { alignSelf: 'flex-start', marginLeft: 6, marginTop: 12, color: PALETTE.textLight, fontSize: 13 },
  input: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PALETTE.border,
    backgroundColor: PALETTE.card,
    color: PALETTE.text,
    fontSize: 15,
    marginTop: 6
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  saveButton: { marginTop: 26, backgroundColor: PALETTE.mainButton, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 24 },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 16 }
});

export default EditProfileScreen;