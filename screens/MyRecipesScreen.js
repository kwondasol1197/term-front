import React, { useEffect, useState } from 'react';
import { View, FlatList, ActivityIndicator, Text, TouchableOpacity, StyleSheet } from 'react-native';
import axios from 'axios';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';
import { COLORS, PALETTE } from '../theme/colors';

const MyRecipesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyRecipes = async () => {
    if (!user?.token) {
      setRecipes([]);
      setLoading(false);
      return;
    }
    try {
      const headers = { 'x-auth-token': user.token };
      const res = await axios.get(`${API_URL}/api/recipes/mine`, { headers });
      setRecipes(res.data || []);
    } catch {
      setRecipes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', fetchMyRecipes);
    fetchMyRecipes();
    return unsub;
  }, [navigation, user]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMyRecipes();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PALETTE.mainButton} />
      </View>
    );
  }

  if (recipes.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>등록한 레시피가 없습니다</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddRecipe')}>
          <Text style={styles.buttonText}>등록하기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      data={recipes}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => <RecipeCard recipe={item} onPress={() => navigation.navigate('RecipeDetail', { recipeId: item._id })} />}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: PALETTE.background },
  emptyText: { fontSize: 15, color: PALETTE.textLight, marginBottom: 18, textAlign: 'center' },
  button: { backgroundColor: PALETTE.mainButton, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 22 },
  buttonText: { color: '#fff', fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 40 }
});

export default MyRecipesScreen;