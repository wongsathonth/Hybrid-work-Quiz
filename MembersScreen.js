import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Image, ActivityIndicator, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import Theme from './styles/theme';

const DEFAULT_AVATAR = "https://www.w3schools.com/howto/img_avatar.png";
const BASE_URL = "https://cis.kku.ac.th";
const API_KEY = Constants.expoConfig.extra.API_KEY;

export default function MembersScreen() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  const loadToken = async () => {
    const t = await AsyncStorage.getItem("token");
    setToken(t);
  };

  useFocusEffect(
    useCallback(() => {
      loadToken();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      if (!token) return;

      const fetchMembers = async () => {
        setLoading(true);
        try {
          const res = await fetch(`${BASE_URL}/api/classroom/class/2565`, {
            method: "GET",
            headers: {
              accept: "application/json",
              "x-api-key": API_KEY,
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await res.json();
          console.log("Members API response:", data); // <-- debug

          if (data?.data) {
            setMembers(Array.isArray(data.data) ? data.data : [data.data]);
          } else {
            setMembers([]);
          }
        } catch (err) {
          console.error("Error fetching members:", err);
        } finally {
          setLoading(false);
        }
      };

      fetchMembers();
    }, [token])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
        <Text style={{ marginTop: 8 }}>Loading members...</Text>
      </View>
    );
  }

  if (!members.length) {
    return (
      <View style={styles.center}>
        <Text style={{ color: Theme.colors.muted }}>ไม่พบสมาชิก</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Theme.colors.background }]}> 
      {/* หัวข้อพร้อมจำนวนสมาชิก */}
      <Text style={[styles.title, { color: Theme.colors.text }] }>
        สมาชิก ปี 2565 ({members.length})
      </Text>

      <FlatList
        data={members}
        keyExtractor={(item) => item._id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: Theme.colors.card }]}>
            <Image
              source={{
                uri: item.image?.startsWith("http")
                  ? item.image
                  : item.image
                  ? `${BASE_URL}${item.image}`
                  : DEFAULT_AVATAR,
              }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: Theme.colors.text }]}>{item.firstname} {item.lastname}</Text>
              <Text style={[styles.email, { color: Theme.colors.muted }]}>{item.email}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background, padding: Theme.spacing.page },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 12, textAlign: "center" },
  card: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10 },
  avatar: { width: 56, height: 56, borderRadius: 28, marginRight: 12, borderWidth: 1, borderColor: '#e6eef7' },
  name: { fontSize: 16, fontWeight: "600" },
  email: { fontSize: 13 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  separator: { height: 10 },
});

