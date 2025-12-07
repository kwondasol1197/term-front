import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('사용자 정보 로드 중 오류:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/api/users/login`, { email, password });
      const { token, user } = response.data;
      const userData = { ...user, token };
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      console.log('로그인 성공:', userData);
      return true;
    } catch (error) {
      console.error('로그인 실패:', error.response ? error.response.data : error.message);
      throw new Error(error.response?.data?.message || '로그인 실패');
    }
  };

  const register = async (username, email, password) => {
    try {
      await axios.post(`${API_URL}/api/users/register`, { username, email, password });
      return await login(email, password);
    } catch (error) {
      console.error('회원가입 실패:', error.response ? error.response.data : error.message);
      throw new Error(error.response?.data?.message || '회원가입 실패');
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('로그아웃 실패:', error);
    }
  };

  const addRecipe = async (recipeData) => {
    if (!user?.token) {
      throw new Error('로그인이 필요합니다.');
    }
    try {
      const response = await axios.post(`${API_URL}/api/recipes`, recipeData, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      console.log('레시피 등록 성공:', response.data);
      return response.data;
    } catch (error) {
      console.error('레시피 등록 실패:', error.response?.data || error.message);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        setUser,
        addRecipe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
