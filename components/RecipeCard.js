import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const RecipeCard = ({ recipe, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {recipe.imageUrl ? (
        <Image source={{ uri: recipe.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Ionicons name="restaurant-outline" size={40} color="#ccc" />
        </View>
      )}
      
      <View style={styles.contentContainer}>
        <Text style={styles.title}>{recipe.title}</Text>
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.metaText}>{recipe.cookingTime}분</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="stats-chart-outline" size={16} color="#666" />
            <Text style={styles.metaText}>{recipe.difficulty}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="heart-outline" size={16} color="#666" />
            <Text style={styles.metaText}>{recipe.likes ? recipe.likes.length : 0}</Text>
          </View>
        </View>
        
        {recipe.creator && (
          <View style={styles.userContainer}>
            {recipe.creator.profileImage ? (
              <Image source={{ uri: recipe.creator.profileImage }} style={styles.userImage} />
            ) : (
              <View style={styles.userImagePlaceholder}>
                <Text style={styles.userInitial}>{recipe.creator.username.charAt(0)}</Text>
              </View>
            )}
            <Text style={styles.username}>{recipe.creator.username}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
  },
  noImage: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  userImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  userImagePlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userInitial: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  username: {
    fontSize: 14,
    color: '#666',
  },
});

export default RecipeCard;