// screens/MyPageScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  ActivityIndicator, 
  TouchableOpacity, 
  ScrollView,
  Image 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';
import Card, { CardContent } from '../components/Card';
import Button from '../components/Button';

const MyPageScreen = ({ navigation }) => {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [stats, setStats] = useState({
    recipes: 0,
    favorites: 0,
    followers: 0,
  });

  const handleLogout = () => {
    Alert.alert('로그아웃', '정말 로그아웃하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { 
        text: '확인', 
        style: 'destructive',
        onPress: async () => { 
          await logout(); 
        } 
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={COLORS.primary.main} />
        <Text style={styles.loadingText}>불러오는 중...</Text>
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.container}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.notLoggedInSection}>
            <LinearGradient
              colors={COLORS.primary.gradient}
              style={styles.notLoggedInIcon}
            >
              <Ionicons name="person-outline" size={60} color={COLORS.neutral.white} />
            </LinearGradient>
            <Text style={styles.notLoggedInTitle}>로그인이 필요합니다</Text>
            <Text style={styles.notLoggedInSubtitle}>
              레시피를 저장하고 공유하려면{'\n'}로그인해주세요
            </Text>
            <Button
              title="로그인하기"
              onPress={() => navigation.navigate('AuthFlow', { screen: 'Login' })}
              size="lg"
              fullWidth
              style={styles.loginButton}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  const menuItems = [
    {
      icon: 'book-outline',
      label: '내 레시피',
      color: COLORS.primary.main,
      onPress: () => navigation.navigate('MyRecipes'),
    },
    {
      icon: 'heart-outline',
      label: '좋아요',
      color: COLORS.error.main,
      onPress: () => navigation.navigate('FavoriteRecipes'),
    },
    {
      icon: 'settings-outline',
      label: '설정',
      color: COLORS.neutral.gray600,
      onPress: () => navigation.navigate('EditProfile'),
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <LinearGradient
          colors={COLORS.primary.gradient}
          style={styles.profileHeader}
        >
          <View style={styles.profileImageContainer}>
            {user.profileImage ? (
              <Image 
                source={{ uri: user.profileImage }} 
                style={styles.profileImage} 
              />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Text style={styles.profileInitial}>
                  {user.username?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <TouchableOpacity 
              style={styles.editIconButton}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Ionicons name="camera" size={18} color={COLORS.neutral.white} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <Card variant="elevated" padding="md" style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.recipes}</Text>
                <Text style={styles.statLabel}>레시피</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.favorites}</Text>
                <Text style={styles.statLabel}>좋아요</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.followers}</Text>
                <Text style={styles.statLabel}>팔로워</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>메뉴</Text>
          
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIconContainer, { backgroundColor: `${item.color}15` }]}>
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.neutral.gray400} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <Button
          title="로그아웃"
          onPress={handleLogout}
          variant="outline"
          size="lg"
          fullWidth
          icon={<Ionicons name="log-out-outline" size={20} color={COLORS.primary.main} style={{ marginRight: 8 }} />}
          style={styles.logoutButton}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.xl,
  },
  
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
  },
  
  loadingText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
  },
  
  // Profile Header
  profileHeader: {
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    borderBottomLeftRadius: RADIUS['2xl'],
    borderBottomRightRadius: RADIUS['2xl'],
    ...SHADOWS.lg,
  },
  
  profileImageContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.full,
    borderWidth: 4,
    borderColor: COLORS.neutral.white,
  },
  
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.light,
    borderWidth: 4,
    borderColor: COLORS.neutral.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  profileInitial: {
    fontSize: TYPOGRAPHY.fontSize['4xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.primary.main,
  },
  
  editIconButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.secondary.main,
    borderRadius: RADIUS.full,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.neutral.white,
    ...SHADOWS.md,
  },
  
  username: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.white,
    marginBottom: SPACING.xs / 2,
  },
  
  email: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.white,
    opacity: 0.9,
  },
  
  // Stats
  statsContainer: {
    paddingHorizontal: SPACING.lg,
    marginTop: -SPACING.lg,
    marginBottom: SPACING.lg,
  },
  
  statsCard: {
    ...SHADOWS.lg,
  },
  
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  
  statValue: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.primary.main,
    marginBottom: SPACING.xs / 2,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray600,
  },
  
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.neutral.gray200,
  },
  
  // Menu Section
  menuSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.md,
  },
  
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.neutral.white,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
  },
  
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  
  menuLabel: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.neutral.gray900,
  },
  
  logoutButton: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  
  // Not Logged In
  notLoggedInSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING['3xl'],
  },
  
  notLoggedInIcon: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.xl,
  },
  
  notLoggedInTitle: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  
  notLoggedInSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.fontSize.base * TYPOGRAPHY.lineHeight.relaxed,
    marginBottom: SPACING.xl,
  },
  
  loginButton: {
    minWidth: 200,
  },
});

export default MyPageScreen;
