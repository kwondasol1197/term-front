// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator } from 'react-native';

import { AuthProvider, useAuth } from './context/AuthContext'; 
import { RecipeProvider } from './context/RecipeContext'; 

import HomeScreen from './screens/HomeScreen';
import RecipeDetailScreen from './screens/RecipeDetailScreen';
import AddRecipeScreen from './screens/AddRecipeScreen';
import ProfileScreen from './screens/ProfileScreen'; 
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import MyPageScreen from './screens/MyPageScreen';
import FavoriteRecipesScreen from './screens/FavoriteRecipeScreen';
import MyRecipesScreen from './screens/MyRecipesScreen';
import EditProfileScreen from './screens/EditProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}> 
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: '홈' }} />
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen} options={{ title: '내 레시피' }} />
      <Stack.Screen name="FavoriteRecipes" component={FavoriteRecipesScreen} options={{ title: '좋아요' }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: '레시피' }} />
      <Stack.Screen name="AddRecipe" component={AddRecipeScreen} options={{ title: '레시피 등록' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: '개인 정보 수정' }} />
    </Stack.Navigator>
  );
}

function MyPageStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MyPage" component={MyPageScreen} options={{ title: '마이페이지' }} />
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen} options={{ title: '내 레시피' }} />
      <Stack.Screen name="FavoriteRecipes" component={FavoriteRecipesScreen} options={{ title: '좋아요' }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: '레시피' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: '개인 정보 수정' }} />
    </Stack.Navigator>
  );
}

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'MyPageTab') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007aff', 
        tabBarInactiveTintColor: 'gray',  
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeStack} 
        options={{ title: '홈' }} 
      />
      <Tab.Screen 
        name="MyPageTab" 
        component={MyPageStack} 
        options={{ title: '마이페이지' }} 
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) { 
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? ( 
        <Stack.Screen name="MainApp" component={MainTabNavigator} />
      ) : ( 
        <Stack.Screen name="AuthFlow" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RecipeProvider>
        <NavigationContainer>
          <RootNavigator /> 
        </NavigationContainer>
      </RecipeProvider>
    </AuthProvider>
  );
}
