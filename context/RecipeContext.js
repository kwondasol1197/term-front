
import React, { createContext, useState, useContext } from 'react';

const RecipeContext = createContext();

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecipes = async (filters = {}) => {
    try {
      setLoading(true);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('레시피를 불러오는데 실패했어요:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchRecipeDetails = async (recipeId) => {
    try {
      setLoading(true);
      setLoading(false);
    } catch (error) {
      console.error('레시피 상세정보를 불러오는데 실패했어요:', error);
      setLoading(false);
    }
  };

  return (
    <RecipeContext.Provider value={{
      recipes,
      loading,
      selectedRecipe,
      refreshing,
      fetchRecipes,
      fetchRecipeDetails,
      setSelectedRecipe,
      setRefreshing
    }}>
      {children}
    </RecipeContext.Provider>
  );
};

export const useRecipes = () => useContext(RecipeContext);