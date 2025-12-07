// screens/MyPageScreen.js
import React from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { PALETTE } from '../theme/colors';

const MyPageScreen = ({ navigation }) => {
  const { user, isAuthenticated, logout, loading } = useAuth();

  const handleLogout = () => {
    Alert.alert('로그아웃', '정말 로그아웃?', [
      { text: '취소', style: 'cancel' },
      { text: '확인', onPress: async () => { await logout(); } }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PALETTE.mainButton} />
        <Text style={styles.loadingText}>불러오는 중</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>마이페이지</Text>
      {isAuthenticated && user ? (
        <View style={styles.userInfoSection}>
          <Ionicons name="person-circle" size={80} color={PALETTE.accent} />
          <Text style={styles.username}>{user.username}님 환영합니다</Text>
            <Text style={styles.email}>{user.email}</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('HomeTab', { screen: 'MyRecipes' })}>
              <Ionicons name="receipt-outline" size={20} color={PALETTE.accent} />
              <Text style={styles.actionButtonText}>내 레시피</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('HomeTab', { screen: 'FavoriteRecipes' })}>
              <Ionicons name="heart-outline" size={20} color={PALETTE.accent} />
              <Text style={styles.actionButtonText}>좋아요</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('HomeTab', { screen: 'EditProfile' })}>
              <Ionicons name="settings-outline" size={20} color={PALETTE.accent} />
              <Text style={styles.actionButtonText}>개인 정보 수정</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color="#fff" />
              <Text style={styles.logoutButtonText}>로그아웃</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.notLoggedInSection}>
          <Ionicons name="alert-circle-outline" size={60} color={PALETTE.muted} />
          <Text style={styles.message}>로그인이 필요합니다</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('AuthFlow', { screen: 'Login' })}>
            <Text style={styles.loginButtonText}>로그인하기</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', backgroundColor: PALETTE.background, padding: 20, paddingTop: 50 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PALETTE.background },
  loadingText: { marginTop: 10, fontSize: 15, color: PALETTE.textLight },
  title: { fontSize: 30, fontWeight: '700', marginBottom: 34, color: PALETTE.text },
  userInfoSection: {
    width: '100%',
    alignItems: 'center',
    padding: 24,
    backgroundColor: PALETTE.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PALETTE.border
  },
  username: { fontSize: 22, fontWeight: '700', marginTop: 14, marginBottom: 4, color: PALETTE.text },
  email: { fontSize: 14, color: PALETTE.textLight, marginBottom: 24 },
  buttonContainer: { width: '100%' },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.background,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: PALETTE.border
  },
  actionButtonText: { fontSize: 15, color: PALETTE.text, fontWeight: '600', marginLeft: 10 },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.subButton,
    padding: 16,
    borderRadius: 14,
    marginTop: 10,
    justifyContent: 'center'
  },
  logoutButtonText: { fontSize: 15, color: '#fff', fontWeight: '700', marginLeft: 10 },
  notLoggedInSection: { alignItems: 'center', marginTop: 60 },
  message: { fontSize: 17, color: PALETTE.textLight, marginTop: 14, marginBottom: 20 },
  loginButton: { backgroundColor: PALETTE.mainButton, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 24 },
  loginButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' }
});

export default MyPageScreen;
