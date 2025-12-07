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
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sortBy, setSortBy] = useState('latest'); // latest, popular, time
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['전체', '한식', '중식', '일식', '양식', '디저트', '간식', '음료'];
  const difficultyLevels = ['전체', '쉬움', '보통', '어려움'];
  const [selectedDifficulty, setSelectedDifficulty] = useState('전체');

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
    let result = [...data];
    
    // 검색어 필터
    if (q.trim()) {
      const lower = q.toLowerCase();
      result = result.filter(r => {
        const t = (r.title || '').toLowerCase();
        const c = (r.category || '').toLowerCase();
        const ing = Array.isArray(r.ingredients) ? r.ingredients.some(i => i.toLowerCase().includes(lower)) : false;
        return t.includes(lower) || c.includes(lower) || ing;
      });
    }
    
    // 카테고리 필터
    if (selectedCategory !== '전체') {
      result = result.filter(r => r.category === selectedCategory);
    }
    
    // 난이도 필터
    if (selectedDifficulty !== '전체') {
      result = result.filter(r => r.difficulty === selectedDifficulty);
    }
    
    // 정렬
    if (sortBy === 'popular') {
      result.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else if (sortBy === 'time') {
      result.sort((a, b) => (a.cookingTime || 0) - (b.cookingTime || 0));
    } else {
      // latest (default)
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    return result;
  };

  const fetchRecipes = async () => {
    try {
      const headers = user?.token ? { 'x-auth-token': user.token } : {};
      const response = await axios.get(`${API_URL}/api/recipes`, { headers });
      const data = response.data || [];
      setRecipes(data);
      const filtered = applyFilter(data, searchQuery);
      setFilteredRecipes(filtered);
    } catch {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  // 필터/정렬 변경시 재적용
  useEffect(() => {
    if (recipes.length > 0) {
      setFilteredRecipes(applyFilter(recipes, searchQuery));
    }
  }, [selectedCategory, selectedDifficulty, sortBy, searchQuery]);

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
      {/* Search Bar */}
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
        <TouchableOpacity 
          style={styles.filterToggle}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="options" size={24} color={COLORS.primary.main} />
        </TouchableOpacity>
      </View>

      {/* Filters Section */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          {/* Category Filter */}
          <Text style={styles.filterLabel}>카테고리</Text>
          <View style={styles.filterChips}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.filterChip,
                  selectedCategory === cat && styles.filterChipActive
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[
                  styles.filterChipText,
                  selectedCategory === cat && styles.filterChipTextActive
                ]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Difficulty Filter */}
          <Text style={styles.filterLabel}>난이도</Text>
          <View style={styles.filterChips}>
            {difficultyLevels.map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.filterChip,
                  selectedDifficulty === level && styles.filterChipActive
                ]}
                onPress={() => setSelectedDifficulty(level)}
              >
                <Text style={[
                  styles.filterChipText,
                  selectedDifficulty === level && styles.filterChipTextActive
                ]}>
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sort Options */}
          <Text style={styles.filterLabel}>정렬</Text>
          <View style={styles.sortButtons}>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'latest' && styles.sortButtonActive]}
              onPress={() => setSortBy('latest')}
            >
              <Ionicons 
                name="time" 
                size={18} 
                color={sortBy === 'latest' ? COLORS.neutral.white : COLORS.neutral.gray600} 
              />
              <Text style={[
                styles.sortButtonText,
                sortBy === 'latest' && styles.sortButtonTextActive
              ]}>
                최신순
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'popular' && styles.sortButtonActive]}
              onPress={() => setSortBy('popular')}
            >
              <Ionicons 
                name="heart" 
                size={18} 
                color={sortBy === 'popular' ? COLORS.neutral.white : COLORS.neutral.gray600} 
              />
              <Text style={[
                styles.sortButtonText,
                sortBy === 'popular' && styles.sortButtonTextActive
              ]}>
                인기순
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'time' && styles.sortButtonActive]}
              onPress={() => setSortBy('time')}
            >
              <Ionicons 
                name="speedometer" 
                size={18} 
                color={sortBy === 'time' ? COLORS.neutral.white : COLORS.neutral.gray600} 
              />
              <Text style={[
                styles.sortButtonText,
                sortBy === 'time' && styles.sortButtonTextActive
              ]}>
                빠른순
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Results Count */}
      <View style={styles.resultsBar}>
        <Text style={styles.resultsText}>
          총 {filteredRecipes.length}개의 레시피
        </Text>
      </View>

      {/* Recipe List */}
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
  
  // Search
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
  filterToggle: {
    marginLeft: SPACING.sm,
    padding: SPACING.xs,
  },
  
  // Filters
  filtersContainer: {
    backgroundColor: COLORS.neutral.white,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    ...SHADOWS.sm,
  },
  
  filterLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray700,
    marginBottom: SPACING.xs,
    marginTop: SPACING.sm,
  },
  
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.neutral.gray300,
  },
  
  filterChipActive: {
    backgroundColor: COLORS.primary.main,
    borderColor: COLORS.primary.main,
  },
  
  filterChipText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray700,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  filterChipTextActive: {
    color: COLORS.neutral.white,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
  },
  
  // Sort
  sortButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  
  sortButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.neutral.gray300,
  },
  
  sortButtonActive: {
    backgroundColor: COLORS.primary.main,
    borderColor: COLORS.primary.main,
  },
  
  sortButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.neutral.gray700,
  },
  
  sortButtonTextActive: {
    color: COLORS.neutral.white,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
  },
  
  // Results
  resultsBar: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  
  resultsText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray600,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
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