import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import axios from 'axios';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';
import { COLORS, PALETTE } from '../theme/colors';

const FavoriteRecipesScreen = ({ navigation }) => {
  const { user, isAuthenticated } = useAuth();
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavoriteRecipes = async () => {
    if (!isAuthenticated || !user?.token) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const token = user.token;
      const response = await axios.get(`${API_URL}/api/users/favorites`, { headers: { 'x-auth-token': token } });
      setFavoriteRecipes(response.data);
    } catch (error) {
      Alert.alert('오류', '불러오기 실패');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchFavoriteRecipes);
    return unsubscribe;
  }, [navigation, isAuthenticated, user]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchFavoriteRecipes();
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PALETTE.mainButton} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={styles.messageContainer}>
        <Text style={styles.messageText}>로그인 후 이용 가능</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('AuthFlow', { screen: 'Login' })}>
          <Text style={styles.loginButtonText}>로그인</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>즐겨찾기</Text>
      {favoriteRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>즐겨찾기 없음</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => navigation.navigate('HomeTab')}>
            <Text style={styles.browseButtonText}>레시피 둘러보기</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoriteRecipes}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item}
              onPress={() => navigation.navigate('RecipeDetail', { recipeId: item._id })}
            />
          )}
          keyExtractor={item => item._id}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETTE.background, paddingTop: 20 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 20, color: PALETTE.text },
  messageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  messageText: { fontSize: 16, color: PALETTE.textLight, textAlign: 'center', marginBottom: 20 },
  loginButton: { backgroundColor: PALETTE.mainButton, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 24 },
  loginButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { fontSize: 16, color: PALETTE.textLight, textAlign: 'center', marginBottom: 20 },
  browseButton: { backgroundColor: PALETTE.mainButton, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 24 },
  browseButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  listContent: { paddingHorizontal: 16, paddingBottom: 20 }
});

export default FavoriteRecipesScreen;