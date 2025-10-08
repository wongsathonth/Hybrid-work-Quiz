import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppHeader from './components/AppHeader';
import Theme from './styles/theme';

import LoginScreen from "./LoginScreen";
import ProfileScreen from "./ProfileScreen";
import MembersScreen from "./MembersScreen";
import StatusScreen from "./StatusScreen.js";

const Tab = createBottomTabNavigator();

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const u = await AsyncStorage.getItem('user');
        if (u) setUser(JSON.parse(u));
      } catch (e) {
        console.error('Load user error', e);
      }
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (e) {
      console.error('Logout error', e);
    }
  };

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <AppHeader title="" onLogout={handleLogout} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: Theme.colors.primary },
          headerTintColor: Theme.colors.white,
          tabBarActiveTintColor: "#007AFF",
          tabBarInactiveTintColor: "#888",
          tabBarStyle: {
            backgroundColor: "#fff",
            borderTopWidth: 0.5,
            borderTopColor: "#ddd",
            height: 60,
            paddingBottom: 5,
          },
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === "Members") {
              iconName = "people-outline";
            } else if (route.name === "Status") {
              iconName = "create-outline";
            } else if (route.name === "Profile") {
              iconName = "person-circle-outline";
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="Members"
          options={{ title: "สมาชิกตามปี" }}
          children={({ navigation }) => <MembersScreen user={user} navigation={navigation} onLogout={handleLogout} />}
        />
        <Tab.Screen
          name="Status"
          options={{ title: "โพสต์สถานะ" }}
          children={({ navigation }) => <StatusScreen user={user} navigation={navigation} onLogout={handleLogout} />}
        />
        <Tab.Screen
          name="Profile"
          options={{ title: "โปรไฟล์" }}
          children={({ navigation }) => <ProfileScreen user={user} navigation={navigation} onLogout={handleLogout} />}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
