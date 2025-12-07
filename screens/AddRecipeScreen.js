import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import axios from 'axios';
import { COLORS, PALETTE } from '../theme/colors';

const AddRecipeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [ingredients, setIngredients] = useState(['']);
  const [steps, setSteps] = useState(['']);
  const [cookingTime, setCookingTime] = useState('');
  const [difficulty, setDifficulty] = useState('보통');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async () => {
    if (!title || !cookingTime || !category || ingredients.every(i => !i.trim()) || steps.every(s => !s.trim())) {
      Alert.alert('오류', '필수 항목 입력');
      return;
    }
    const cookingTimeNum = Number(cookingTime);
    if (!Number.isFinite(cookingTimeNum) || cookingTimeNum <= 0) {
      Alert.alert('오류', '유효한 시간 입력');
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
      form.append('cookingTime', cookingTimeNum.toString());
      form.append('difficulty', difficulty);
      form.append('category', category);
      form.append('ingredients', JSON.stringify(ingredients.filter(i => i.trim())));
      form.append('steps', JSON.stringify(steps.filter(s => s.trim())));
      form.append('tags', JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)));
      if (image) {
        form.append('image', { uri: image, name: `recipe_${Date.now()}.jpg`, type: 'image/jpeg' });
      }
      await axios.post(`${API_URL}/api/recipes`, form, {
        headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token }
      });
      Alert.alert('성공', '등록 완료', [{ text: '확인', onPress: () => navigation.goBack() }]);
      setTitle(''); setIngredients(['']); setSteps(['']); setCookingTime(''); setCategory(''); setTags(''); setImage(null);
    } catch (e) {
      Alert.alert('실패', e.response?.data?.message || '오류');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>새 레시피</Text>
      <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage} activeOpacity={0.85}>
        {image ? (
          <Image source={{ uri: image }} style={styles.selectedImage} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="camera" size={44} color={PALETTE.accent} />
            <Text style={styles.imagePlaceholderText}>이미지 추가</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>제목</Text>
      <TextInput style={styles.input} placeholder="예: 김치찌개" placeholderTextColor={PALETTE.muted} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>조리 시간(분)</Text>
      <TextInput style={styles.input} placeholder="예: 30" placeholderTextColor={PALETTE.muted} keyboardType="numeric" value={cookingTime} onChangeText={(t) => setCookingTime(t.replace(/[^0-9]/g, ''))} />

      <Text style={styles.label}>난이도</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={difficulty} onValueChange={setDifficulty} style={styles.picker}>
          <Picker.Item label="쉬움" value="쉬움" />
          <Picker.Item label="보통" value="보통" />
          <Picker.Item label="어려움" value="어려움" />
        </Picker>
      </View>

      <Text style={styles.label}>카테고리</Text>
      <TextInput style={styles.input} placeholder="예: 한식" placeholderTextColor={PALETTE.muted} value={category} onChangeText={setCategory} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>재료</Text>
        <TouchableOpacity onPress={addIngredient}>
          <Ionicons name="add-circle" size={30} color={PALETTE.accent} />
        </TouchableOpacity>
      </View>
      {ingredients.map((item, index) => (
        <View key={index} style={styles.row}>
          <TextInput
            style={styles.smallInput}
            placeholder={`재료 ${index + 1}`}
            placeholderTextColor={PALETTE.muted}
            value={item}
            onChangeText={(t) => handleIngredientChange(t, index)}
          />
          {ingredients.length > 1 && (
            <TouchableOpacity onPress={() => removeIngredient(index)}>
              <Ionicons name="remove-circle" size={26} color={PALETTE.subButton} />
            </TouchableOpacity>
          )}
        </View>
      ))}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>조리 단계</Text>
        <TouchableOpacity onPress={addStep}>
          <Ionicons name="add-circle" size={30} color={PALETTE.accent} />
        </TouchableOpacity>
      </View>
      {steps.map((item, index) => (
        <View key={index} style={styles.row}>
          <TextInput
            style={[styles.smallInput, styles.multiline]}
            placeholder={`단계 ${index + 1}`}
            placeholderTextColor={PALETTE.muted}
            value={item}
            onChangeText={(t) => handleStepChange(t, index)}
            multiline
          />
          {steps.length > 1 && (
            <TouchableOpacity onPress={() => removeStep(index)}>
              <Ionicons name="remove-circle" size={26} color={PALETTE.subButton} />
            </TouchableOpacity>
          )}
        </View>
      ))}

      <Text style={styles.label}>태그(쉼표 구분)</Text>
      <TextInput style={styles.input} placeholder="예: 매콤, 간단" placeholderTextColor={PALETTE.muted} value={tags} onChangeText={setTags} />

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>등록하기</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETTE.background },
  content: { padding: 22, paddingBottom: 60 },
  headerTitle: { fontSize: 26, fontWeight: '700', color: PALETTE.text, marginBottom: 22, textAlign: 'center' },
  label: { fontSize: 15, fontWeight: '600', color: PALETTE.text, marginTop: 14, marginBottom: 8 },
  input: {
    backgroundColor: PALETTE.card,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: PALETTE.text
  },
  smallInput: {
    flex: 1,
    backgroundColor: PALETTE.card,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: PALETTE.text,
    marginRight: 10
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  pickerContainer: {
    backgroundColor: PALETTE.card,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 14,
    overflow: 'hidden'
  },
  picker: { height: 140, width: '100%' },
  imagePickerButton: {
    height: 190,
    backgroundColor: PALETTE.card,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 18,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  selectedImage: { width: '100%', height: '100%', borderRadius: 18 },
  imagePlaceholder: { alignItems: 'center' },
  imagePlaceholderText: { marginTop: 8, fontSize: 13, color: PALETTE.textLight },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: PALETTE.text },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  submitButton: {
    backgroundColor: PALETTE.mainButton,
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 30
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' }
});

export default AddRecipeScreen;