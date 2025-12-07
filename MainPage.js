import React from 'react';
import { View, Text, StyleSheet, TextInput, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
const Stack = createNativeStackNavigator();

function HomeScreen() {
  return (
      <ScrollView style={styles.container}>
      {/* 상단 타이틀 */}
      <Text style={styles.subTitle}>LiftCall</Text>
      <Text style={styles.title}>고소작업대{"\n"}렌탈</Text>

      {/* 메인 이미지 */}
      <Image
        source={require('./assets/mainimage.png')}
        style={styles.mainImage}
        resizeMode="contain"
      />

      {/* 검색창 */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#888" />
        <TextInput placeholder="검색" style={styles.searchInput} />
      </View>

      {/* 카테고리 */}
      <Text style={styles.sectionTitle}>카테고리</Text>
      <View style={styles.categoryRow}>
        {['고소작업대', '그냥 작업대', '솜이 귀여웡'].map((cat, idx) => (
          <TouchableOpacity key={idx} style={styles.categoryButton}>
            <Text style={styles.categoryText}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 인기 섹션 */}
      <Text style={styles.sectionTitle}>인기 상품</Text>
      <TouchableOpacity style={styles.popularCard}>
        <Image
          source={require('./assets/mainimage.png')}
          style={styles.popularImage}
          resizeMode="contain"
        />
        <View>
          <Text style={styles.popularName}>고소작업대</Text>
          <Text style={styles.popularPrice}>300만원/월</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
    
  );
}

function RentalsScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>장비 대여 화면</Text>
    </View>
  );
}

function ProfileScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>내 정보 화면</Text>
    </View>
  );
}

const Tab = createBottomTabNavigator();

export default function MainPage({ navigation }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === '홈') {
            iconName = 'home';
          } else if (route.name === '대여') {
            iconName = 'construct';
          } else if (route.name === '내정보') {
            iconName = 'person';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#ff6600',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="홈" component={HomeScreen} />
      <Tab.Screen name="대여" component={RentalsScreen} />
      <Tab.Screen name="내정보" component={ProfileScreen} />
    </Tab.Navigator>
    
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  subTitle: { fontSize: 14, color: '#888', fontWeight: '500' },
  title: { fontSize: 28, fontWeight: 'bold', marginVertical: 10 },
  mainImage: { width: '100%', height: 180, marginVertical: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f4f4f4',
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 45,
    marginVertical: 15,
  },
  searchInput: { flex: 1, marginLeft: 8 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginVertical: 10 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryButton: {
    backgroundColor: '#f4f4f4',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryText: { fontSize: 14, fontWeight: '500' },
  popularCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f4f4f4',
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  popularImage: { width: 60, height: 60, marginRight: 10 },
  popularName: { fontSize: 16, fontWeight: 'bold' },
  popularPrice: { fontSize: 14, color: '#888' },
});
