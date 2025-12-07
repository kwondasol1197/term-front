import React, { useEffect, useState, useLayoutEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Text, TextInput } from 'react-native';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import { API_URL } from '../config';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { PALETTE } from '../theme/colors';

const HomeScreen = ({ navigation }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate(isAuthenticated ? 'AddRecipe' : 'Login')}
          style={styles.headerBtn}
        >
          <Ionicons name="add-circle" size={26} color={PALETTE.accent} />
        </TouchableOpacity>
      ),
      headerTitle: '레시피',
      headerStyle: { backgroundColor: PALETTE.background },
      headerTitleStyle: { color: PALETTE.text, fontWeight: '600' }
    });
  }, [navigation, isAuthenticated]);

  const applyFilter = (data, q) => {
    if (!q.trim()) return data;
    const lower = q.toLowerCase();
    return data.filter(r => {
      const t = (r.title || '').toLowerCase();
      const c = (r.category || '').toLowerCase();
      const ing = Array.isArray(r.ingredients) ? r.ingredients.some(i => i.toLowerCase().includes(lower)) : false;
      return t.includes(lower) || c.includes(lower) || ing;
    });
  };

  const fetchRecipes = async () => {
    try {
      const headers = user?.token ? { 'x-auth-token': user.token } : {};
      const response = await axios.get(`${API_URL}/api/recipes`, { headers });
      const data = response.data || [];
      setRecipes(data);
      setFilteredRecipes(applyFilter(data, searchQuery));
    } catch {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isLoading) {
      const unsubscribe = navigation.addListener('focus', fetchRecipes);
      return unsubscribe;
    }
  }, [navigation, isLoading, user]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchRecipes();
  };

  const handleRecipePress = (recipe) => {
    navigation.navigate('RecipeDetail', { recipeId: recipe._id });
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    setFilteredRecipes(applyFilter(recipes, text));
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PALETTE.mainButton} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={PALETTE.textLight} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="레시피 검색..."
          placeholderTextColor={PALETTE.muted}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color={PALETTE.textLight} />
          </TouchableOpacity>
        )}
      </View>
      {filteredRecipes.length > 0 ? (
        <FlatList
          data={filteredRecipes}
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                onPress={() => handleRecipePress(item)}
              />
            )}
          keyExtractor={item => item._id}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={56} color={PALETTE.muted} />
          <Text style={styles.emptyStateText}>
            {searchQuery ? `"${searchQuery}" 결과가 없습니다.` : '아직 레시피가 없습니다.'}
          </Text>
          <TouchableOpacity
            style={styles.emptyAction}
            onPress={() => navigation.navigate(isAuthenticated ? 'AddRecipe' : 'Login')}
          >
            <Text style={styles.emptyActionText}>레시피 추가하기</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerBtn: { marginRight: 14 },
  container: { flex: 1, backgroundColor: PALETTE.background },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.card,
    borderRadius: 14,
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: PALETTE.border
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: PALETTE.text },
  listContent: { padding: 16, paddingBottom: 30 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PALETTE.background },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyStateText: { marginTop: 14, fontSize: 16, color: PALETTE.textLight, textAlign: 'center' },
  emptyAction: {
    backgroundColor: PALETTE.mainButton,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 26
  },
  emptyActionText: { color: '#FFF', fontWeight: '600', fontSize: 15 }
});

export default HomeScreen;