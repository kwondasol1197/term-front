import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import axios from 'axios';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardContent, CardHeader } from '../components/Card';

const AddRecipeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState(['']);
  const [steps, setSteps] = useState(['']);
  const [cookingTime, setCookingTime] = useState('');
  const [difficulty, setDifficulty] = useState('보통');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // 자동 저장 (초안)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (title || description || ingredients.some(i => i.trim())) {
        // AsyncStorage에 저장 가능
        console.log('Auto-saving draft...');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [title, description, ingredients, steps]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 권한 필요');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85
    });
    if (!result.canceled && result.assets?.length > 0) setImage(result.assets[0].uri);
  };

  const addIngredient = () => setIngredients([...ingredients, '']);
  const handleIngredientChange = (text, i) => {
    const next = [...ingredients]; next[i] = text; setIngredients(next);
  };
  const removeIngredient = (i) => {
    if (ingredients.length === 1) return;
    setIngredients(ingredients.filter((_, idx) => idx !== i));
  };

  const addStep = () => setSteps([...steps, '']);
  const handleStepChange = (text, i) => {
    const next = [...steps]; next[i] = text; setSteps(next);
  };
  const removeStep = (i) => {
    if (steps.length === 1) return;
    setSteps(steps.filter((_, idx) => idx !== i));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!title.trim()) newErrors.title = '레시피 제목을 입력하세요';
    if (!cookingTime) newErrors.cookingTime = '조리 시간을 입력하세요';
    else if (Number(cookingTime) <= 0) newErrors.cookingTime = '올바른 시간을 입력하세요';
    if (!category.trim()) newErrors.category = '카테고리를 입력하세요';
    if (ingredients.every(i => !i.trim())) newErrors.ingredients = '최소 1개 이상의 재료를 입력하세요';
    if (steps.every(s => !s.trim())) newErrors.steps = '최소 1개 이상의 조리 단계를 입력하세요';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('입력 오류', '모든 필수 항목을 올바르게 입력해주세요');
      return;
    }
    
    setLoading(true);
    try {
      const token = user?.token;
      if (!token) {
        Alert.alert('오류', '로그인 필요');
        setLoading(false);
        return;
      }
      
      const form = new FormData();
      form.append('title', title);
      if (description) form.append('description', description);
      form.append('cookingTime', cookingTime);
      form.append('difficulty', difficulty);
      form.append('category', category);
      form.append('ingredients', JSON.stringify(ingredients.filter(i => i.trim())));
      form.append('steps', JSON.stringify(steps.filter(s => s.trim())));
      if (tags) form.append('tags', JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)));
      if (image) {
        form.append('image', { uri: image, name: `recipe_${Date.now()}.jpg`, type: 'image/jpeg' });
      }
      
      await axios.post(`${API_URL}/api/recipes`, form, {
        headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token }
      });
      
      Alert.alert('성공', '레시피가 등록되었습니다!', [
        { text: '확인', onPress: () => navigation.goBack() }
      ]);
    } catch (e) {
      Alert.alert('실패', e.response?.data?.message || '레시피 등록에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[COLORS.primary.light, COLORS.background.primary]}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.neutral.gray900} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>새 레시피 작성</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Image Upload */}
          <Card style={styles.imageCard}>
            <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage} activeOpacity={0.9}>
              {image ? (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: image }} style={styles.selectedImage} />
                  <View style={styles.imageOverlay}>
                    <Ionicons name="camera" size={32} color={COLORS.neutral.white} />
                    <Text style={styles.imageOverlayText}>사진 변경</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.imagePlaceholder}>
                  <LinearGradient
                    colors={[COLORS.primary.main, COLORS.secondary.main]}
                    style={styles.cameraIcon}
                  >
                    <Ionicons name="camera" size={40} color={COLORS.neutral.white} />
                  </LinearGradient>
                  <Text style={styles.imagePlaceholderTitle}>레시피 사진 추가</Text>
                  <Text style={styles.imagePlaceholderText}>완성된 요리 사진을 올려주세요</Text>
                </View>
              )}
            </TouchableOpacity>
          </Card>

          {/* Basic Info */}
          <Card style={styles.sectionCard}>
            <CardHeader title="기본 정보" icon="information-circle" />
            <CardContent>
              <Input
                label="레시피 제목"
                placeholder="예: 김치찌개"
                value={title}
                onChangeText={setTitle}
                error={errors.title}
                leftIcon="restaurant"
              />
              
              <Input
                label="간단한 설명 (선택)"
                placeholder="이 레시피에 대해 간단히 설명해주세요"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                leftIcon="document-text"
              />

              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: SPACING.sm }}>
                  <Input
                    label="조리 시간"
                    placeholder="분"
                    value={cookingTime}
                    onChangeText={(t) => setCookingTime(t.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    error={errors.cookingTime}
                    leftIcon="time"
                  />
                </View>
                <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                  <Input
                    label="카테고리"
                    placeholder="예: 한식"
                    value={category}
                    onChangeText={setCategory}
                    error={errors.category}
                    leftIcon="grid"
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>난이도</Text>
              <View style={styles.difficultyButtons}>
                {['쉬움', '보통', '어려움'].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.difficultyButton,
                      difficulty === level && styles.difficultyButtonActive
                    ]}
                    onPress={() => setDifficulty(level)}
                  >
                    <Text style={[
                      styles.difficultyButtonText,
                      difficulty === level && styles.difficultyButtonTextActive
                    ]}>
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </CardContent>
          </Card>

          {/* Ingredients */}
          <Card style={styles.sectionCard}>
            <CardHeader
              title="재료"
              icon="nutrition"
              action={
                <TouchableOpacity onPress={addIngredient} style={styles.addButton}>
                  <Ionicons name="add-circle" size={28} color={COLORS.primary.main} />
                </TouchableOpacity>
              }
            />
            <CardContent>
              {errors.ingredients && (
                <Text style={styles.errorText}>{errors.ingredients}</Text>
              )}
              {ingredients.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemNumber}>
                    <Text style={styles.itemNumberText}>{index + 1}</Text>
                  </View>
                  <TextInput
                    style={styles.itemInput}
                    placeholder={`재료 ${index + 1} (예: 돼지고기 300g)`}
                    placeholderTextColor={COLORS.neutral.gray400}
                    value={item}
                    onChangeText={(t) => handleIngredientChange(t, index)}
                  />
                  {ingredients.length > 1 && (
                    <TouchableOpacity onPress={() => removeIngredient(index)} style={styles.removeButton}>
                      <Ionicons name="close-circle" size={24} color={COLORS.error.main} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </CardContent>
          </Card>

          {/* Steps */}
          <Card style={styles.sectionCard}>
            <CardHeader
              title="조리 순서"
              icon="list"
              action={
                <TouchableOpacity onPress={addStep} style={styles.addButton}>
                  <Ionicons name="add-circle" size={28} color={COLORS.primary.main} />
                </TouchableOpacity>
              }
            />
            <CardContent>
              {errors.steps && (
                <Text style={styles.errorText}>{errors.steps}</Text>
              )}
              {steps.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={[styles.itemNumber, styles.stepNumber]}>
                    <Text style={styles.itemNumberText}>{index + 1}</Text>
                  </View>
                  <TextInput
                    style={[styles.itemInput, styles.stepInput]}
                    placeholder={`조리 단계 ${index + 1}을 상세히 작성해주세요`}
                    placeholderTextColor={COLORS.neutral.gray400}
                    value={item}
                    onChangeText={(t) => handleStepChange(t, index)}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                  {steps.length > 1 && (
                    <TouchableOpacity onPress={() => removeStep(index)} style={styles.removeButton}>
                      <Ionicons name="close-circle" size={24} color={COLORS.error.main} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </CardContent>
          </Card>

          {/* Tags */}
          <Card style={styles.sectionCard}>
            <CardHeader title="태그 (선택)" icon="pricetag" />
            <CardContent>
              <Input
                placeholder="예: 매콤, 간단, 한그릇음식 (쉼표로 구분)"
                value={tags}
                onChangeText={setTags}
                leftIcon="pricetags"
              />
              <Text style={styles.helperText}>
                태그를 추가하면 다른 사용자가 레시피를 더 쉽게 찾을 수 있습니다
              </Text>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <View style={styles.submitContainer}>
            <Button
              title={loading ? "등록 중..." : "레시피 등록하기"}
              onPress={handleSubmit}
              loading={loading}
              fullWidth
              size="lg"
              icon="checkmark-circle"
            />
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  gradient: {
    flex: 1,
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING['2xl'] + SPACING.md,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutral.gray200,
  },
  
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.neutral.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
  },
  
  scrollView: {
    flex: 1,
  },
  
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING['3xl'],
  },
  
  // Image Card
  imageCard: {
    marginBottom: SPACING.lg,
    overflow: 'hidden',
  },
  
  imagePickerButton: {
    height: 220,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  
  selectedImage: {
    width: '100%',
    height: '100%',
  },
  
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  imageOverlayText: {
    color: COLORS.neutral.white,
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    marginTop: SPACING.xs,
  },
  
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background.secondary,
  },
  
  cameraIcon: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  
  imagePlaceholderTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.xs,
  },
  
  imagePlaceholderText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray600,
  },
  
  // Section Card
  sectionCard: {
    marginBottom: SPACING.lg,
  },
  
  inputLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray700,
    marginBottom: SPACING.xs,
  },
  
  row: {
    flexDirection: 'row',
  },
  
  // Difficulty Buttons
  difficultyButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  
  difficultyButton: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.neutral.gray300,
    alignItems: 'center',
    backgroundColor: COLORS.neutral.white,
  },
  
  difficultyButtonActive: {
    borderColor: COLORS.primary.main,
    backgroundColor: COLORS.primary.light,
  },
  
  difficultyButtonText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.neutral.gray600,
  },
  
  difficultyButtonTextActive: {
    color: COLORS.primary.main,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
  
  // List Items
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  
  itemNumber: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  
  stepNumber: {
    backgroundColor: COLORS.secondary.main,
  },
  
  itemNumberText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.white,
  },
  
  itemInput: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.neutral.gray300,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray900,
  },
  
  stepInput: {
    minHeight: 80,
    paddingTop: SPACING.sm + 2,
  },
  
  addButton: {
    padding: SPACING.xs,
  },
  
  removeButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.xs,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.error.main,
    marginBottom: SPACING.sm,
  },
  
  helperText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.neutral.gray600,
    marginTop: SPACING.xs,
    lineHeight: TYPOGRAPHY.fontSize.xs * 1.5,
  },
  
  submitContainer: {
    marginTop: SPACING.lg,
  },
});

export default AddRecipeScreen;