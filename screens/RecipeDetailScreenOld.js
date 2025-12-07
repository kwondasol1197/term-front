import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, KeyboardAvoidingView, Platform, FlatList } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { COLORS, PALETTE } from '../theme/colors';

const RecipeDetailScreen = ({ route, navigation }) => {
  const { recipeId } = route.params;
  const { user, isAuthenticated } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);

  const fetchRecipeDetails = async () => {
    const token = user?.token;
    const headers = token ? { 'x-auth-token': token } : {};
    const res = await axios.get(`${API_URL}/api/recipes/${recipeId}`, { headers });
    setRecipe(res.data);
    setIsLiked(user && res.data.likes ? res.data.likes.includes(user.id) : false);
  };
  const fetchComments = async () => {
    const res = await axios.get(`${API_URL}/api/recipes/${recipeId}/comments`);
    setComments(res.data);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await fetchRecipeDetails();
        await fetchComments();
      } catch {
        Alert.alert('오류', '로딩 실패');
      } finally {
        setLoading(false);
      }
    })();
  }, [recipeId, user]);

  const handleLikePress = async () => {
    if (!isAuthenticated || !user?.token) {
      Alert.alert('로그인 필요', '좋아요는 로그인 필요');
      return;
    }
    const prev = isLiked;
    setIsLiked(!prev);
    setRecipe(r => r ? { ...r, likes: prev ? r.likes.filter(id => id !== user.id) : [...r.likes, user.id] } : r);
    try {
      await axios.post(`${API_URL}/api/recipes/${recipeId}/like`, {}, { headers: { 'x-auth-token': user.token } });
    } catch {
      setIsLiked(prev);
      setRecipe(r => r ? { ...r, likes: prev ? [...r.likes, user.id] : r.likes.filter(id => id !== user.id) } : r);
      Alert.alert('오류', '처리 실패');
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated || !user?.token) {
      Alert.alert('로그인 필요', '댓글 작성은 로그인 필요');
      return;
    }
    if (newCommentText.trim() === '') return;
    try {
      const res = await axios.post(`${API_URL}/api/recipes/${recipeId}/comments`, { text: newCommentText }, { headers: { 'x-auth-token': user.token } });
      setComments([res.data, ...comments]);
      setNewCommentText('');
    } catch {
      Alert.alert('오류', '댓글 실패');
    }
  };

  const handleDeleteRecipe = async () => {
    Alert.alert('삭제', '삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            if (!user?.token) return;
            await axios.delete(`${API_URL}/api/recipes/${recipeId}`, { headers: { 'x-auth-token': user.token } });
            Alert.alert('완료', '삭제됨');
            navigation.goBack();
          } catch {
            Alert.alert('오류', '삭제 실패');
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={PALETTE.mainButton} />
        <Text style={styles.loaderText}>불러오는 중...</Text>
      </View>
    );
  }
  if (!recipe) {
    return (
      <View style={styles.loader}>
        <Text style={styles.error}>레시피 없음</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>뒤로</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isCreator = user && recipe.creator && (typeof recipe.creator === 'object' ? user.id === recipe.creator._id : user.id === recipe.creator.toString());

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {recipe.imageUrl ? (
          <Image source={{ uri: recipe.imageUrl.startsWith('http') ? recipe.imageUrl : `${API_URL}${recipe.imageUrl}` }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholderBox]}>
            <Ionicons name="image" size={56} color={PALETTE.muted} />
            <Text style={styles.imagePlaceholderText}>이미지 없음</Text>
          </View>
        )}
        <View style={styles.card}>
          <Text style={styles.title}>{recipe.title}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={18} color={PALETTE.textLight} />
              <Text style={styles.metaText}>{recipe.cookingTime}분</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="stats-chart-outline" size={18} color={PALETTE.textLight} />
              <Text style={styles.metaText}>{recipe.difficulty}</Text>
            </View>
            <TouchableOpacity style={styles.likeBtn} onPress={handleLikePress}>
              <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={26} color={isLiked ? PALETTE.subButton : PALETTE.textLight} />
              <Text style={styles.likeCount}>{recipe.likes?.length || 0}</Text>
            </TouchableOpacity>
          </View>
          {recipe.creator && (
            <View style={styles.creator}>
              {recipe.creator.profileImage ? (
                <Image source={{ uri: recipe.creator.profileImage }} style={styles.creatorImage} />
              ) : (
                <View style={styles.creatorImageFallback}>
                  <Text style={styles.creatorInitial}>{recipe.creator.username.charAt(0)}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.creatorName}>{recipe.creator.username}</Text>
                {recipe.createdAt && <Text style={styles.createdAt}>{new Date(recipe.createdAt).toLocaleDateString()}</Text>}
              </View>
            </View>
          )}
          <Text style={styles.sectionTitle}>재료</Text>
          {recipe.ingredients.map((ing, i) => <Text key={i} style={styles.listItem}>• {ing}</Text>)}
          <Text style={styles.sectionTitle}>조리 방법</Text>
          {recipe.steps.map((st, i) => <Text key={i} style={styles.listItem}>{i + 1}. {st}</Text>)}
          {(recipe.tags?.length || recipe.category) ? (
            <View style={styles.tags}>
              {recipe.category && <Text style={styles.tag}>#{recipe.category}</Text>}
              {recipe.tags.map((t, i) => <Text key={i} style={styles.tag}>#{t}</Text>)}
            </View>
          ) : null}
          {isCreator && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteRecipe}>
              <Ionicons name="trash-outline" size={20} color="#fff" />
              <Text style={styles.deleteBtnText}>삭제</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.sectionTitle}>댓글 {comments.length}</Text>
          <View style={styles.commentInputRow}>
            <TextInput
              style={styles.commentInput}
              placeholder={isAuthenticated ? '댓글 입력...' : '로그인 필요'}
              placeholderTextColor={PALETTE.muted}
              value={newCommentText}
              onChangeText={setNewCommentText}
              multiline
              editable={isAuthenticated}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!isAuthenticated || newCommentText.trim() === '') && { backgroundColor: PALETTE.border }]}
              disabled={!isAuthenticated || newCommentText.trim() === ''}
              onPress={handleAddComment}
            >
              <Ionicons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          {comments.length === 0 ? (
            <Text style={styles.noComments}>첫 댓글을 남겨보세요.</Text>
          ) : (
            <FlatList
              data={comments}
              keyExtractor={(item) => item._id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.commentItem}>
                  {item.user?.profileImage ? (
                    <Image source={{ uri: item.user.profileImage }} style={styles.commentAvatar} />
                  ) : (
                    <View style={styles.commentAvatarFallback}>
                      <Text style={styles.commentInitial}>{item.user?.username?.charAt(0) || '?'}</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.commentUser}>{item.user?.username || '알 수 없음'}</Text>
                    <Text style={styles.commentText}>{item.text}</Text>
                    <Text style={styles.commentDate}>{new Date(item.createdAt).toLocaleString()}</Text>
                  </View>
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scroll: { paddingBottom: 50 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PALETTE.background },
  loaderText: { marginTop: 10, color: PALETTE.textLight },
  error: { color: PALETTE.subButton, fontSize: 16, marginBottom: 14 },
  backBtn: { backgroundColor: PALETTE.mainButton, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 14 },
  backBtnText: { color: '#fff', fontWeight: '600' },
  image: { width: '100%', height: 250, backgroundColor: '#ddd' },
  imagePlaceholderBox: { justifyContent: 'center', alignItems: 'center' },
  imagePlaceholderText: { marginTop: 8, color: PALETTE.muted },
  card: { backgroundColor: PALETTE.card, marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, borderWidth: 1, borderColor: PALETTE.border },
  title: { fontSize: 26, fontWeight: '700', color: PALETTE.text, marginBottom: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', marginRight: 18 },
  metaText: { marginLeft: 6, fontSize: 15, color: PALETTE.textLight },
  likeBtn: { flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' },
  likeCount: { marginLeft: 6, fontSize: 15, color: PALETTE.textLight },
  creator: { flexDirection: 'row', backgroundColor: PALETTE.background, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: PALETTE.border, marginBottom: 20 },
  creatorImage: { width: 46, height: 46, borderRadius: 23, marginRight: 12 },
  creatorImageFallback: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#e0e3e7', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  creatorInitial: { fontSize: 18, fontWeight: '700', color: PALETTE.textLight },
  creatorName: { fontSize: 15, fontWeight: '700', color: PALETTE.text },
  createdAt: { fontSize: 12, color: PALETTE.textLight, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: PALETTE.text, marginTop: 24, marginBottom: 12 },
  listItem: { fontSize: 15, lineHeight: 22, color: PALETTE.textLight, marginBottom: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 },
  tag: { backgroundColor: PALETTE.background, color: PALETTE.text, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 24, marginRight: 8, marginBottom: 8, fontSize: 13, fontWeight: '600', borderWidth: 1, borderColor: PALETTE.border },
  deleteBtn: { flexDirection: 'row', backgroundColor: PALETTE.subButton, paddingVertical: 14, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  deleteBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', marginLeft: 8 },
  commentInputRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 14 },
  commentInput: { flex: 1, backgroundColor: '#F1F0EC', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, fontSize: 15, color: PALETTE.text },
  sendBtn: { width: 52, height: 52, backgroundColor: PALETTE.mainButton, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  noComments: { textAlign: 'center', marginTop: 14, color: PALETTE.textLight, fontSize: 14 },
  commentItem: { flexDirection: 'row', padding: 12, borderRadius: 16, backgroundColor: PALETTE.card, borderWidth: 1, borderColor: PALETTE.border, marginBottom: 10 },
  commentAvatar: { width: 34, height: 34, borderRadius: 17, marginRight: 10 },
  commentAvatarFallback: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#d7dbe0', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  commentInitial: { fontSize: 14, fontWeight: '700', color: PALETTE.textLight },
  commentUser: { fontWeight: '700', fontSize: 14, color: PALETTE.text, marginBottom: 2 },
  commentText: { fontSize: 15, color: PALETTE.textLight, lineHeight: 20 },
  commentDate: { fontSize: 11, color: PALETTE.muted, marginTop: 6, textAlign: 'right' }
});

export default RecipeDetailScreen;
