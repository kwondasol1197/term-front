import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';
import Badge from './Badge';

const RecipeCard = ({ recipe, onPress, variant = 'default' }) => {
  const likesCount = recipe.likes ? recipe.likes.length : 0;
  const isLiked = recipe.isLiked || false;

  if (variant === 'compact') {
    return (
      <TouchableOpacity 
        style={styles.cardCompact} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        {recipe.imageUrl ? (
          <Image source={{ uri: recipe.imageUrl }} style={styles.imageCompact} />
        ) : (
          <View style={[styles.imageCompact, styles.noImage]}>
            <Ionicons name="restaurant-outline" size={24} color={COLORS.neutral.gray400} />
          </View>
        )}
        
        <View style={styles.contentCompact}>
          <Text style={styles.titleCompact} numberOfLines={2}>{recipe.title}</Text>
          <View style={styles.metaRowCompact}>
            <Ionicons name="time-outline" size={14} color={COLORS.neutral.gray500} />
            <Text style={styles.metaTextCompact}>{recipe.cookingTime}분</Text>
            <Ionicons name="heart" size={14} color={COLORS.primary.main} style={{ marginLeft: SPACING.sm }} />
            <Text style={styles.metaTextCompact}>{likesCount}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        {recipe.imageUrl ? (
          <Image source={{ uri: recipe.imageUrl }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.noImage]}>
            <Ionicons name="restaurant-outline" size={60} color={COLORS.neutral.gray300} />
          </View>
        )}
        
        {/* Image Overlay Gradient */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.imageGradient}
        >
          {recipe.category && (
            <Badge 
              label={recipe.category} 
              variant="primary" 
              size="sm"
              style={styles.categoryBadge}
            />
          )}
        </LinearGradient>
        
        {/* Like Button */}
        <View style={styles.likeButton}>
          <View style={styles.likeButtonInner}>
            <Ionicons 
              name={isLiked ? "heart" : "heart-outline"} 
              size={20} 
              color={isLiked ? COLORS.primary.main : COLORS.neutral.gray600} 
            />
          </View>
        </View>
      </View>
      
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={2}>{recipe.title}</Text>
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <View style={styles.metaIconContainer}>
              <Ionicons name="time-outline" size={16} color={COLORS.primary.main} />
            </View>
            <Text style={styles.metaText}>{recipe.cookingTime}분</Text>
          </View>
          
          {recipe.difficulty && (
            <View style={styles.metaItem}>
              <View style={styles.metaIconContainer}>
                <Ionicons name="stats-chart-outline" size={16} color={COLORS.secondary.main} />
              </View>
              <Text style={styles.metaText}>{recipe.difficulty}</Text>
            </View>
          )}
          
          <View style={styles.metaItem}>
            <View style={styles.metaIconContainer}>
              <Ionicons name="heart" size={16} color={COLORS.error.main} />
            </View>
            <Text style={styles.metaText}>{likesCount}</Text>
          </View>
        </View>
        
        {recipe.creator && (
          <View style={styles.divider} />
        )}
        
        {recipe.creator && (
          <View style={styles.userContainer}>
            {recipe.creator.profileImage ? (
              <Image 
                source={{ uri: recipe.creator.profileImage }} 
                style={styles.userImage} 
              />
            ) : (
              <View style={styles.userImagePlaceholder}>
                <Text style={styles.userInitial}>
                  {recipe.creator.username?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.username}>{recipe.creator.username || '익명'}</Text>
              {recipe.createdAt && (
                <Text style={styles.timestamp}>
                  {new Date(recipe.createdAt).toLocaleDateString('ko-KR')}
                </Text>
              )}
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.neutral.white,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
    overflow: 'hidden',
  },
  
  cardCompact: {
    flexDirection: 'row',
    backgroundColor: COLORS.neutral.white,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    padding: SPACING.sm,
    ...SHADOWS.sm,
    overflow: 'hidden',
  },
  
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 220,
  },
  
  image: {
    width: '100%',
    height: '100%',
  },
  
  imageCompact: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.md,
  },
  
  noImage: {
    backgroundColor: COLORS.neutral.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  
  categoryBadge: {
    alignSelf: 'flex-start',
  },
  
  likeButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    ...SHADOWS.md,
  },
  
  likeButtonInner: {
    backgroundColor: COLORS.neutral.white,
    borderRadius: RADIUS.full,
    padding: SPACING.xs,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  contentContainer: {
    padding: SPACING.md,
  },
  
  contentCompact: {
    flex: 1,
    marginLeft: SPACING.sm,
    justifyContent: 'center',
  },
  
  title: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.sm,
    lineHeight: TYPOGRAPHY.fontSize.lg * 1.3,
  },
  
  titleCompact: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.xs,
  },
  
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  
  metaRowCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  metaIconContainer: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginRight: 6,
  },
  
  metaText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray600,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  metaTextCompact: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.neutral.gray600,
    marginLeft: 2,
  },
  
  divider: {
    height: 1,
    backgroundColor: COLORS.neutral.gray200,
    marginVertical: SPACING.sm,
  },
  
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  userImage: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
  },
  
  userImagePlaceholder: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  
  userInitial: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.primary.main,
  },
  
  userInfo: {
    flex: 1,
  },
  
  username: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.neutral.gray700,
  },
  
  timestamp: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.neutral.gray500,
    marginTop: 2,
  },
});

export default RecipeCard;