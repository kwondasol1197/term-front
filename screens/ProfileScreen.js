import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, PALETTE } from '../theme/colors';

const ProfileScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [userRecipes, setUserRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUserProfile({
      username: user?.username || '사용자',
      bio: user?.bio || '소개가 없습니다',
      profileImage: user?.profileImage || null,
      followers: 0,
      following: 0
    });
    setUserRecipes([]);
    setLoading(false);
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PALETTE.mainButton} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.profileHeader}>
        {userProfile.profileImage ? (
          <Image source={{ uri: userProfile.profileImage }} style={styles.profileImage} />
        ) : (
          <View style={styles.profileImagePlaceholder}>
            <Text style={styles.profileInitial}>{userProfile.username.charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.username}>{userProfile.username}</Text>
        <Text style={styles.bio}>{userProfile.bio}</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userRecipes.length}</Text>
            <Text style={styles.statLabel}>레시피</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userProfile.followers}</Text>
            <Text style={styles.statLabel}>팔로워</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userProfile.following}</Text>
            <Text style={styles.statLabel}>팔로잉</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('EditProfile')}>
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={styles.editButtonText}>프로필 수정</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>내 레시피</Text>
      </View>
      {userRecipes.length > 0 ? (
        <Text style={styles.placeholder}>레시피 목록 표시 예정</Text>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="restaurant-outline" size={60} color={PALETTE.muted} />
          <Text style={styles.emptyStateText}>아직 레시피가 없습니다</Text>
          <TouchableOpacity style={styles.addRecipeButton} onPress={() => navigation.navigate('AddRecipe')}>
            <Text style={styles.addRecipeButtonText}>첫 레시피 등록하기</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETTE.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PALETTE.background },
  profileHeader: { alignItems: 'center', padding: 24, borderBottomWidth: 1, borderBottomColor: PALETTE.border },
  profileImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 14 },
  profileImagePlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#E6E2DB', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  profileInitial: { fontSize: 40, fontWeight: '700', color: PALETTE.text },
  username: { fontSize: 22, fontWeight: '700', marginBottom: 6, color: PALETTE.text },
  bio: { fontSize: 14, color: PALETTE.textLight, marginBottom: 18, textAlign: 'center' },
  statsContainer: { flexDirection: 'row', marginBottom: 16 },
  statItem: { alignItems: 'center', marginHorizontal: 18 },
  statNumber: { fontSize: 18, fontWeight: '700', color: PALETTE.text },
  statLabel: { fontSize: 12, color: PALETTE.textLight, marginTop: 4 },
  editButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: PALETTE.mainButton, borderRadius: 24, paddingVertical: 10, paddingHorizontal: 22 },
  editButtonText: { color: '#fff', fontWeight: '600', marginLeft: 6 },
  sectionHeader: { paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: PALETTE.border },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: PALETTE.text },
  emptyState: { padding: 34, alignItems: 'center' },
  emptyStateText: { fontSize: 15, color: PALETTE.textLight, marginTop: 14, marginBottom: 20 },
  addRecipeButton: { backgroundColor: PALETTE.mainButton, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 28 },
  addRecipeButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  placeholder: { padding: 20, color: PALETTE.textLight },
});

export default ProfileScreen;