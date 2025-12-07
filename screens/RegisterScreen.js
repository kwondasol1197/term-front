import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  TouchableOpacity 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';
import Button from '../components/Button';
import Input from '../components/Input';

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!username) {
      newErrors.username = '사용자명을 입력해주세요';
    } else if (username.length < 2) {
      newErrors.username = '사용자명은 최소 2자 이상이어야 합니다';
    }
    
    if (!email) {
      newErrors.email = '이메일을 입력해주세요';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다';
    }
    
    if (!password) {
      newErrors.password = '비밀번호를 입력해주세요';
    } else if (password.length < 6) {
      newErrors.password = '비밀번호는 최소 6자 이상이어야 합니다';
    }
    
    if (!passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호 확인을 입력해주세요';
    } else if (password !== passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      await register(username, email, password);
      Alert.alert(
        '회원가입 성공', 
        '환영합니다! 로그인 페이지로 이동합니다.',
        [{ text: '확인', onPress: () => navigation.replace('Login') }]
      );
    } catch (e) {
      Alert.alert('회원가입 실패', e.message || '다시 시도해주세요');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[COLORS.secondary.light, COLORS.background.primary]}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.neutral.gray900} />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={[COLORS.secondary.main, COLORS.secondary.dark]}
                style={styles.logo}
              >
                <Ionicons name="person-add" size={40} color={COLORS.neutral.white} />
              </LinearGradient>
            </View>
            <Text style={styles.title}>회원가입</Text>
            <Text style={styles.subtitle}>새로운 레시피의 세계로 초대합니다</Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Input
              label="사용자명"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                if (errors.username) setErrors({ ...errors, username: null });
              }}
              placeholder="닉네임을 입력하세요"
              autoCapitalize="none"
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
              label="비밀번호"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors({ ...errors, password: null });
              }}
              placeholder="••••••••"
              secureTextEntry
              error={errors.password}
              leftIcon={
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />

            <Input
              label="비밀번호 확인"
              value={passwordConfirm}
              onChangeText={(text) => {
                setPasswordConfirm(text);
                if (errors.passwordConfirm) setErrors({ ...errors, passwordConfirm: null });
              }}
              placeholder="••••••••"
              secureTextEntry
              error={errors.passwordConfirm}
              leftIcon={
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.neutral.gray500} />
              }
            />

            <Button
              title="회원가입"
              onPress={handleRegister}
              loading={loading}
              fullWidth
              size="lg"
              variant="secondary"
              style={styles.registerButton}
            />

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>이미 계정이 있으신가요?</Text>
              <Button
                title="로그인"
                onPress={() => navigation.navigate('Login')}
                variant="ghost"
                size="sm"
              />
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  gradient: {
    flex: 1,
  },
  
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING['2xl'],
  },
  
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.neutral.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  
  logoContainer: {
    marginBottom: SPACING.lg,
    ...SHADOWS.lg,
  },
  
  logo: {
    width: 80,
    height: 80,
    borderRadius: RADIUS['2xl'],
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.fontSize.base * TYPOGRAPHY.lineHeight.relaxed,
  },
  
  formContainer: {
    flex: 1,
  },
  
  registerButton: {
    marginTop: SPACING.sm,
  },
  
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.xs,
  },
  
  loginText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
  },
});

export default RegisterScreen;