import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  Share,
  Dimensions,
  Animated
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Card, { CardContent, CardHeader } from '../components/Card';
import Badge from '../components/Badge';

const { width } = Dimensions.get('window');

const RecipeDetailScreen = ({ route, navigation }) => {
  const { recipeId } = route.params;
  const { user, isAuthenticated } = useAuth();
  const scrollY = useRef(new Animated.Value(0)).current;
  
  // States
  const [recipe, setRecipe] = useState(null);
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState('ingredients'); // ingredients, steps, comments
  const [servings, setServings] = useState(1);

  useEffect(() => {
    fetchData();
  }, [recipeId, user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchRecipeDetails(), fetchComments()]);
    } catch (error) {
      Alert.alert('오류', '레시피를 불러올 수 없습니다');
    } finally {
      setLoading(false);
    }
  };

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

  const handleLikePress = async () => {
    if (!isAuthenticated || !user?.token) {
      Alert.alert('로그인 필요', '좋아요를 누르려면 로그인이 필요합니다');
      return;
    }
    
    const prev = isLiked;
    setIsLiked(!prev);
    
    try {
      const token = user.token;
      await axios.post(
        `${API_URL}/api/recipes/${recipeId}/like`,
        {},
        { headers: { 'x-auth-token': token } }
      );
      await fetchRecipeDetails();
    } catch {
      setIsLiked(prev);
      Alert.alert('오류', '좋아요 처리 실패');
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${recipe.title}\n\n${recipe.description || '맛있는 레시피를 확인해보세요!'}\n\n레시피 앱에서 보기`,
        title: recipe.title,
      });
    } catch (error) {
      console.log('공유 오류:', error);
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated || !user?.token) {
      Alert.alert('로그인 필요', '댓글을 작성하려면 로그인이 필요합니다');
      return;
    }
    
    if (!newCommentText.trim()) {
      Alert.alert('알림', '댓글 내용을 입력해주세요');
      return;
    }
    
    try {
      const token = user.token;
      await axios.post(
        `${API_URL}/api/recipes/${recipeId}/comments`,
        { text: newCommentText },
        { headers: { 'x-auth-token': token } }
      );
      setNewCommentText('');
      await fetchComments();
      Alert.alert('성공', '댓글이 등록되었습니다');
    } catch {
      Alert.alert('오류', '댓글 등록 실패');
    }
  };

  const handleDeleteComment = async (commentId) => {
    Alert.alert('댓글 삭제', '정말 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            const token = user?.token;
            await axios.delete(
              `${API_URL}/api/recipes/${recipeId}/comments/${commentId}`,
              { headers: { 'x-auth-token': token } }
            );
            await fetchComments();
          } catch {
            Alert.alert('오류', '댓글 삭제 실패');
          }
        },
      },
    ]);
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary.main} />
        <Text style={styles.loadingText}>레시피 불러오는 중...</Text>
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color={COLORS.neutral.gray400} />
        <Text style={styles.errorText}>레시피를 찾을 수 없습니다</Text>
        <Button title="돌아가기" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const likesCount = recipe.likes ? recipe.likes.length : 0;
  const commentsCount = comments.length;

  return (
    <View style={styles.container}>
      {/* Animated Header */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <LinearGradient
          colors={[COLORS.neutral.white, COLORS.background.secondary]}
          style={styles.headerGradient}
        >
          <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.neutral.gray900} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{recipe.title}</Text>
          <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={24} color={COLORS.neutral.gray900} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          {recipe.imageUrl ? (
            <Image source={{ uri: recipe.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={styles.noImage}>
              <Ionicons name="restaurant-outline" size={80} color={COLORS.neutral.gray300} />
            </View>
          )}
          
          {/* Floating Action Buttons */}
          <View style={styles.floatingButtons}>
            <TouchableOpacity style={styles.floatingButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={COLORS.neutral.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.floatingButton} onPress={handleShare}>
              <Ionicons name="share-outline" size={24} color={COLORS.neutral.white} />
            </TouchableOpacity>
          </View>

          {/* Gradient Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.heroGradient}
          >
            {recipe.category && (
              <Badge label={recipe.category} variant="primary" />
            )}
          </LinearGradient>
        </View>

        {/* Recipe Info Card */}
        <View style={styles.content}>
          <View style={styles.titleSection}>
            <Text style={styles.title}>{recipe.title}</Text>
            
            {/* Creator Info */}
            {recipe.creator && (
              <TouchableOpacity style={styles.creatorInfo}>
                {recipe.creator.profileImage ? (
                  <Image 
                    source={{ uri: recipe.creator.profileImage }} 
                    style={styles.creatorImage} 
                  />
                ) : (
                  <View style={styles.creatorImagePlaceholder}>
                    <Text style={styles.creatorInitial}>
                      {recipe.creator.username?.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.creatorDetails}>
                  <Text style={styles.creatorName}>{recipe.creator.username}</Text>
                  {recipe.createdAt && (
                    <Text style={styles.creatorDate}>
                      {new Date(recipe.createdAt).toLocaleDateString('ko-KR')}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="time-outline" size={20} color={COLORS.primary.main} />
              </View>
              <View>
                <Text style={styles.statValue}>{recipe.cookingTime}분</Text>
                <Text style={styles.statLabel}>조리시간</Text>
              </View>
            </View>

            {recipe.difficulty && (
              <View style={styles.statItem}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="stats-chart-outline" size={20} color={COLORS.secondary.main} />
                </View>
                <View>
                  <Text style={styles.statValue}>{recipe.difficulty}</Text>
                  <Text style={styles.statLabel}>난이도</Text>
                </View>
              </View>
            )}

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="heart" size={20} color={COLORS.error.main} />
              </View>
              <View>
                <Text style={styles.statValue}>{likesCount}</Text>
                <Text style={styles.statLabel}>좋아요</Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, isLiked && styles.actionButtonActive]}
              onPress={handleLikePress}
            >
              <Ionicons 
                name={isLiked ? "heart" : "heart-outline"} 
                size={24} 
                color={isLiked ? COLORS.neutral.white : COLORS.primary.main} 
              />
              <Text style={[styles.actionButtonText, isLiked && styles.actionButtonTextActive]}>
                {isLiked ? '좋아요' : '좋아요'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={24} color={COLORS.primary.main} />
              <Text style={styles.actionButtonText}>공유</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setActiveTab('comments')}
            >
              <Ionicons name="chatbubble-outline" size={24} color={COLORS.primary.main} />
              <Text style={styles.actionButtonText}>{commentsCount}</Text>
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'ingredients' && styles.tabActive]}
              onPress={() => setActiveTab('ingredients')}
            >
              <Text style={[styles.tabText, activeTab === 'ingredients' && styles.tabTextActive]}>
                재료
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'steps' && styles.tabActive]}
              onPress={() => setActiveTab('steps')}
            >
              <Text style={[styles.tabText, activeTab === 'steps' && styles.tabTextActive]}>
                조리순서
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'comments' && styles.tabActive]}
              onPress={() => setActiveTab('comments')}
            >
              <Text style={[styles.tabText, activeTab === 'comments' && styles.tabTextActive]}>
                댓글 ({commentsCount})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          {activeTab === 'ingredients' && (
            <Card style={styles.sectionCard}>
              <CardHeader 
                title="재료" 
                action={
                  <View style={styles.servingsControl}>
                    <TouchableOpacity
                      onPress={() => setServings(Math.max(1, servings - 1))}
                      style={styles.servingsButton}
                    >
                      <Ionicons name="remove" size={16} color={COLORS.primary.main} />
                    </TouchableOpacity>
                    <Text style={styles.servingsText}>{servings}인분</Text>
                    <TouchableOpacity
                      onPress={() => setServings(servings + 1)}
                      style={styles.servingsButton}
                    >
                      <Ionicons name="add" size={16} color={COLORS.primary.main} />
                    </TouchableOpacity>
                  </View>
                }
              />
              <CardContent>
                {recipe.ingredients && recipe.ingredients.map((ingredient, index) => (
                  <View key={index} style={styles.ingredientItem}>
                    <View style={styles.ingredientBullet} />
                    <Text style={styles.ingredientText}>{ingredient}</Text>
                  </View>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === 'steps' && (
            <Card style={styles.sectionCard}>
              <CardHeader title="조리순서" />
              <CardContent>
                {recipe.steps && recipe.steps.map((step, index) => (
                  <View key={index} style={styles.stepItem}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === 'comments' && (
            <View>
              <Card style={styles.sectionCard}>
                <CardHeader title={`댓글 ${commentsCount}개`} />
                <CardContent>
                  {isAuthenticated ? (
                    <View style={styles.commentInputContainer}>
                      <Input
                        value={newCommentText}
                        onChangeText={setNewCommentText}
                        placeholder="댓글을 입력하세요..."
                        multiline
                        numberOfLines={2}
                        containerStyle={{ flex: 1, marginBottom: 0, marginRight: SPACING.sm }}
                      />
                      <TouchableOpacity style={styles.sendButton} onPress={handleAddComment}>
                        <Ionicons name="send" size={20} color={COLORS.neutral.white} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.loginPrompt}>
                      <Text style={styles.loginPromptText}>댓글을 작성하려면 로그인하세요</Text>
                      <Button
                        title="로그인"
                        size="sm"
                        onPress={() => navigation.navigate('AuthFlow', { screen: 'Login' })}
                      />
                    </View>
                  )}

                  {comments.length === 0 ? (
                    <View style={styles.noComments}>
                      <Ionicons name="chatbubble-outline" size={40} color={COLORS.neutral.gray400} />
                      <Text style={styles.noCommentsText}>첫 댓글을 작성해보세요!</Text>
                    </View>
                  ) : (
                    <View style={styles.commentsList}>
                      {comments.map((comment) => (
                        <View key={comment._id} style={styles.commentItem}>
                          <View style={styles.commentHeader}>
                            {comment.author?.profileImage ? (
                              <Image
                                source={{ uri: comment.author.profileImage }}
                                style={styles.commentAvatar}
                              />
                            ) : (
                              <View style={styles.commentAvatarPlaceholder}>
                                <Text style={styles.commentAvatarText}>
                                  {comment.author?.username?.charAt(0).toUpperCase() || 'U'}
                                </Text>
                              </View>
                            )}
                            <View style={styles.commentContent}>
                              <View style={styles.commentMeta}>
                                <Text style={styles.commentAuthor}>
                                  {comment.author?.username || '익명'}
                                </Text>
                                <Text style={styles.commentDate}>
                                  {new Date(comment.createdAt).toLocaleDateString('ko-KR')}
                                </Text>
                              </View>
                              <Text style={styles.commentText}>{comment.text}</Text>
                            </View>
                            {user && comment.author?._id === user.id && (
                              <TouchableOpacity
                                onPress={() => handleDeleteComment(comment._id)}
                                style={styles.deleteButton}
                              >
                                <Ionicons name="trash-outline" size={18} color={COLORS.error.main} />
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </CardContent>
              </Card>
            </View>
          )}
        </View>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
  },
  
  loadingText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background.primary,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.neutral.gray600,
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
  
  // Header
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    ...SHADOWS.md,
  },
  
  headerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING['2xl'] + SPACING.md,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.neutral.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  
  headerTitle: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
    marginHorizontal: SPACING.md,
  },
  
  scrollView: {
    flex: 1,
  },
  
  // Hero Section
  heroContainer: {
    position: 'relative',
    width: width,
    height: 400,
  },
  
  heroImage: {
    width: '100%',
    height: '100%',
  },
  
  noImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.neutral.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  floatingButtons: {
    position: 'absolute',
    top: SPACING['2xl'] + SPACING.md,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
  },
  
  floatingButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
    justifyContent: 'flex-end',
    padding: SPACING.lg,
  },
  
  // Content
  content: {
    backgroundColor: COLORS.background.primary,
    borderTopLeftRadius: RADIUS['2xl'],
    borderTopRightRadius: RADIUS['2xl'],
    marginTop: -SPACING.xl,
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING['3xl'],
  },
  
  titleSection: {
    marginBottom: SPACING.lg,
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.md,
    lineHeight: TYPOGRAPHY.fontSize['3xl'] * 1.3,
  },
  
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  creatorImage: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
  },
  
  creatorImagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  
  creatorInitial: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.primary.main,
  },
  
  creatorDetails: {
    flex: 1,
  },
  
  creatorName: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
  },
  
  creatorDate: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.neutral.gray500,
    marginTop: 2,
  },
  
  // Stats
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.background.secondary,
    borderRadius: RADIUS.xl,
  },
  
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  
  statValue: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.neutral.gray600,
  },
  
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.primary.main,
    gap: SPACING.xs,
  },
  
  actionButtonActive: {
    backgroundColor: COLORS.primary.main,
    borderColor: COLORS.primary.main,
  },
  
  actionButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.primary.main,
  },
  
  actionButtonTextActive: {
    color: COLORS.neutral.white,
  },
  
  // Tabs
  tabs: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.background.secondary,
    borderRadius: RADIUS.lg,
    padding: 4,
  },
  
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  
  tabActive: {
    backgroundColor: COLORS.neutral.white,
    ...SHADOWS.sm,
  },
  
  tabText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.neutral.gray600,
  },
  
  tabTextActive: {
    color: COLORS.primary.main,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
  },
  
  // Section Card
  sectionCard: {
    marginBottom: SPACING.lg,
  },
  
  // Servings Control
  servingsControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  
  servingsButton: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  servingsText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
    marginHorizontal: SPACING.xs,
  },
  
  // Ingredients
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  
  ingredientBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary.main,
    marginTop: 8,
    marginRight: SPACING.sm,
  },
  
  ingredientText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray800,
    lineHeight: TYPOGRAPHY.fontSize.base * 1.5,
  },
  
  // Steps
  stepItem: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  
  stepNumberText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.white,
  },
  
  stepText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray800,
    lineHeight: TYPOGRAPHY.fontSize.base * 1.6,
  },
  
  // Comments
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: SPACING.md,
  },
  
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  
  loginPrompt: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background.secondary,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  
  loginPromptText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
    marginBottom: SPACING.md,
  },
  
  noComments: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  
  noCommentsText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.neutral.gray600,
    marginTop: SPACING.sm,
  },
  
  commentsList: {
    marginTop: SPACING.md,
  },
  
  commentItem: {
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutral.gray200,
  },
  
  commentHeader: {
    flexDirection: 'row',
  },
  
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
  },
  
  commentAvatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  
  commentAvatarText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.secondary.main,
  },
  
  commentContent: {
    flex: 1,
  },
  
  commentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs / 2,
  },
  
  commentAuthor: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
  },
  
  commentDate: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.neutral.gray500,
  },
  
  commentText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray700,
    lineHeight: TYPOGRAPHY.fontSize.sm * 1.5,
  },
  
  deleteButton: {
    padding: SPACING.xs,
  },
});

export default RecipeDetailScreen;
