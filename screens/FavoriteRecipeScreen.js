// screens/FavoriteRecipesScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  Alert,
  TouchableOpacity
} from 'react-native';
import axios from 'axios';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';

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
      const response = await axios.get(`${API_URL}/api/users/favorites`, {
        headers: { 'x-auth-token': token },
      });
      setFavoriteRecipes(response.data);
    } catch (error) {
      console.error('즐겨찾기 레시피 불러오기 오류:', error.response?.data || error.message);
      Alert.alert('오류', '즐겨찾기 목록을 불러오는 데 실패했습니다.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchFavoriteRecipes();
    });
    return unsubscribe;
  }, [navigation, isAuthenticated, user]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchFavoriteRecipes();
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={styles.messageContainer}>
        <Text style={styles.messageText}>로그인해야 즐겨찾기 목록을 볼 수 있어요.</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('AuthFlow', { screen: 'Login' })}>
          <Text style={styles.loginButtonText}>로그인하기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>내 즐겨찾기 레시피</Text>
      {favoriteRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>아직 즐겨찾기한 레시피가 없어요!</Text>
          <TouchableOpacity 
            style={styles.browseButton} 
            onPress={() => navigation.navigate('HomeTab')}
          >
            <Text style={styles.browseButtonText}>레시피 둘러보러 가기</Text>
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
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    paddingTop: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  messageText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: '#007aff',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  browseButton: {
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  }
});

export default FavoriteRecipesScreen;
