import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  Image, 
  ScrollView, 
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform 
} from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardHeader, CardContent } from '../components/Card';

const EditProfileScreen = ({ navigation }) => {
  const { user, setUser } = useAuth();
  
  // Profile Info
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  
  // Password Change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Loading & Errors
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  useEffect(() => {
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setBio(user?.bio || '');
    setProfileImage(user?.profileImage || null);
  }, [user]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 접근 권한이 필요합니다');
      return;
    }
    
    const res = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: ImagePicker.MediaTypeOptions.Images, 
      quality: 0.8, 
      allowsEditing: true,
      aspect: [1, 1],
    });
    
    if (!res.canceled && res.assets && res.assets.length > 0) {
      setProfileImage(res.assets[0].uri);
    }
  };

  const validateProfileForm = () => {
    const newErrors = {};
    
    if (!username || username.trim().length < 2) {
      newErrors.username = '사용자명은 최소 2자 이상이어야 합니다';
    }
    
    if (!email) {
      newErrors.email = '이메일을 입력해주세요';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    
    if (!currentPassword) {
      newErrors.currentPassword = '현재 비밀번호를 입력해주세요';
    }
    
    if (!newPassword) {
      newErrors.newPassword = '새 비밀번호를 입력해주세요';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = '비밀번호는 최소 6자 이상이어야 합니다';
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = '비밀번호 확인을 입력해주세요';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
    }
    
    if (currentPassword && newPassword && currentPassword === newPassword) {
      newErrors.newPassword = '새 비밀번호는 현재 비밀번호와 달라야 합니다';
    }
    
    setPasswordErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateProfileForm()) {
      return;
    }
    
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
      Alert.alert('완료', '프로필이 성공적으로 저장되었습니다', [
        { text: '확인', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('오류', err.response?.data?.message || '저장에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!validatePasswordForm()) {
      return;
    }
    
    setPasswordLoading(true);
    try {
      // 백엔드 API에 맞춰서 userId, currentPassword, newPassword 전달
      const body = { 
        userId: user.id,
        currentPassword, 
        newPassword 
      };
      
      // change-password 엔드포인트 호출
      await axios.put(`${API_URL}/api/users/change-password`, body);
      
      Alert.alert(
        '완료', 
        '비밀번호가 성공적으로 변경되었습니다',
        [{ text: '확인' }]
      );
      
      // Clear password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordErrors({});
    } catch (err) {
      console.log('비밀번호 변경 에러:', err.response?.data);
      const errorMessage = err.response?.data?.message || '비밀번호 변경에 실패했습니다';
      Alert.alert('오류', errorMessage);
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={60} color={COLORS.neutral.gray400} />
        <Text style={styles.centerText}>로그인이 필요합니다</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Image Section */}
        <View style={styles.imageSection}>
          <TouchableOpacity 
            style={styles.imagePicker} 
            onPress={pickImage}
            activeOpacity={0.8}
          >
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>
                  {username?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <View style={styles.cameraButton}>
              <Ionicons name="camera" size={20} color={COLORS.neutral.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.imageHint}>프로필 사진 변경</Text>
        </View>

        {/* Profile Information Card */}
        <Card style={styles.card}>
          <CardHeader 
            title="프로필 정보" 
            subtitle="기본 정보를 수정하세요"
          />
          <CardContent>
            <Input
              label="사용자명"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                if (errors.username) setErrors({ ...errors, username: null });
              }}
              placeholder="닉네임을 입력하세요"
              error={errors.username}
              leftIcon={
                <Ionicons name="person-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />

            <Input
              label="이메일"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors({ ...errors, email: null });
              }}
              placeholder="example@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
              leftIcon={
                <Ionicons name="mail-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />

            <Input
              label="소개"
              value={bio}
              onChangeText={setBio}
              placeholder="자기소개를 입력하세요"
              multiline
              numberOfLines={4}
              containerStyle={{ marginBottom: 0 }}
            />
          </CardContent>
        </Card>

        <Button
          title="프로필 저장"
          onPress={handleSave}
          loading={loading}
          fullWidth
          size="lg"
          style={styles.saveButton}
        />

        {/* Password Change Card */}
        <Card style={styles.card}>
          <CardHeader 
            title="비밀번호 변경" 
            subtitle="보안을 위해 주기적으로 변경하세요"
          />
          <CardContent>
            <View style={styles.warningBox}>
              <Ionicons name="shield-checkmark" size={20} color={COLORS.warning.main} />
              <Text style={styles.warningText}>
                보안을 위해 현재 비밀번호를 먼저 확인합니다
              </Text>
            </View>
            
            <Input
              label="현재 비밀번호"
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                if (passwordErrors.currentPassword) {
                  setPasswordErrors({ ...passwordErrors, currentPassword: null });
                }
              }}
              placeholder="현재 비밀번호 입력"
              secureTextEntry
              error={passwordErrors.currentPassword}
              leftIcon={
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />

            <Input
              label="새 비밀번호"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (passwordErrors.newPassword) {
                  setPasswordErrors({ ...passwordErrors, newPassword: null });
                }
              }}
              placeholder="새 비밀번호 (최소 6자)"
              secureTextEntry
              error={passwordErrors.newPassword}
              leftIcon={
                <Ionicons name="key-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />

            <Input
              label="비밀번호 확인"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors({ ...passwordErrors, confirmPassword: null });
                }
              }}
              placeholder="새 비밀번호 다시 입력"
              secureTextEntry
              error={passwordErrors.confirmPassword}
              containerStyle={{ marginBottom: 0 }}
              leftIcon={
                <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />
          </CardContent>
        </Card>

        <Button
          title="비밀번호 변경"
          onPress={handlePasswordChange}
          loading={passwordLoading}
          fullWidth
          size="lg"
          variant="secondary"
          style={styles.passwordButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    paddingBottom: SPACING['3xl'],
  },
  
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
  },
  
  centerText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.neutral.gray600,
  },
  
  // Image Section
  imageSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  imagePicker: {
    position: 'relative',
    marginBottom: SPACING.sm,
  },
  
  avatar: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    borderWidth: 4,
    borderColor: COLORS.neutral.white,
    ...SHADOWS.lg,
  },
  
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.light,
    borderWidth: 4,
    borderColor: COLORS.neutral.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  
  avatarInitial: {
    fontSize: TYPOGRAPHY.fontSize['4xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.primary.main,
  },
  
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.secondary.main,
    borderRadius: RADIUS.full,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.neutral.white,
    ...SHADOWS.md,
  },
  
  imageHint: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray600,
    textAlign: 'center',
  },
  
  // Cards
  card: {
    marginBottom: SPACING.lg,
  },
  
  // Buttons
  saveButton: {
    marginBottom: SPACING.xl,
  },
  
  passwordButton: {
    marginBottom: SPACING.md,
  },
  
  // Warning Box
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning.light,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  
  warningText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.warning.dark,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
});

export default EditProfileScreen;