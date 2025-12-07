import React, { useEffect, useState, useLayoutEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Text, TextInput } from 'react-native';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import { API_URL } from '../config';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';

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
          <Ionicons name="add-circle" size={26} color={COLORS.primary.main} />
        </TouchableOpacity>
      ),
      headerTitle: '레시피',
      headerStyle: { backgroundColor: COLORS.background.primary },
      headerTitleStyle: { color: COLORS.neutral.gray900, fontWeight: '600' }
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
        <ActivityIndicator size="large" color={COLORS.primary.main} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.neutral.gray500} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="레시피 검색..."
          placeholderTextColor={COLORS.neutral.gray400}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.neutral.gray500} />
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
          <Ionicons name="search-outline" size={56} color={COLORS.neutral.gray400} />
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
  container: { flex: 1, backgroundColor: COLORS.background.secondary },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.neutral.white,
    borderRadius: RADIUS.lg,
    margin: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    ...SHADOWS.sm,
  },
  searchIcon: { marginRight: SPACING.sm },
  searchInput: { flex: 1, fontSize: TYPOGRAPHY.fontSize.base, color: COLORS.neutral.gray900 },
  listContent: { padding: SPACING.md, paddingBottom: SPACING['2xl'] },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background.primary },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  emptyStateText: { marginTop: SPACING.md, fontSize: TYPOGRAPHY.fontSize.base, color: COLORS.neutral.gray600, textAlign: 'center' },
  emptyAction: {
    backgroundColor: COLORS.primary.main,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    marginTop: SPACING.xl,
    ...SHADOWS.md,
  },
  emptyActionText: { color: COLORS.neutral.white, fontWeight: TYPOGRAPHY.fontWeight.semiBold, fontSize: TYPOGRAPHY.fontSize.base }
});

export default HomeScreen;