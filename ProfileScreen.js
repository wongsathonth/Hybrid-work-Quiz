import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import Theme from "./styles/theme";

const API_KEY = Constants.expoConfig.extra.API_KEY;
const DEFAULT_AVATAR = "https://www.w3schools.com/howto/img_avatar.png";
const BASE_URL = "https://cis.kku.ac.th";

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  const fetchProfile = async (userToken) => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/classroom/profile`, {
        method: "GET",
        headers: {
          accept: "application/json",
          "x-api-key": API_KEY,
          Authorization: `Bearer ${userToken}`,
        },
      });
      const result = await response.json();
      setProfile(result.data);
    } catch (e) {
      console.error("Fetch Profile Error:", e);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadTokenAndProfile = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("token");
        if (storedToken) {
          setToken(storedToken);
          fetchProfile(storedToken);
        } else {
          setLoading(false);
          setProfile(null);
        }
      } catch (e) {
        console.error("Error loading token:", e);
        setLoading(false);
      }
    };
    loadTokenAndProfile();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>ไม่สามารถโหลดข้อมูลโปรไฟล์ได้</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* ส่วนหัวโปรไฟล์ */}
        <View style={styles.header}>
          <Image
            source={{
              uri:
                profile?.image && typeof profile.image === "string"
                  ? profile.image.startsWith("http")
                    ? profile.image
                    : `${BASE_URL}${profile.image}`
                  : DEFAULT_AVATAR,
            }}
            style={styles.avatar}
          />
          <Text style={styles.name}>
            {profile.firstname} {profile.lastname}
          </Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        {/* ข้อมูลทั่วไป */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>ข้อมูลทั่วไป</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Role</Text>
            <Text style={styles.value}>{profile.role}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>สถานะยืนยัน</Text>
            <Text style={styles.value}>
              {profile.confirmed ? "✅ ยืนยันแล้ว" : "❌ ยังไม่ยืนยัน"}
            </Text>
          </View>
        </View>

        {/* ข้อมูลการศึกษา */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>ข้อมูลการศึกษา</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Major</Text>
            <Text style={styles.value}>
              {profile.education?.major || "-"}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Student ID</Text>
            <Text style={styles.value}>
              {profile.education?.studentId || "-"}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>ปีที่เข้าศึกษา</Text>
            <Text style={styles.value}>
              {profile.education?.enrollmentYear || "-"}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  container: {
    flexGrow: 1,
    paddingVertical: 24,
    paddingHorizontal: 20, 
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Theme.colors.background,
  },
  header: {
    alignItems: "center",
    marginBottom: 25,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 12,
    borderWidth: 3,
    borderColor: Theme.colors.primary,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: Theme.colors.muted,
  },
  card: {
    backgroundColor: Theme.colors.card,
    padding: 18,
    borderRadius: 14,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.primary,
    marginBottom: 12,
  },
  row: {
    flexDirection: "column", 
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: Theme.colors.muted,
    marginBottom: 4,
  },
  value: {
    fontSize: 14,
    color: Theme.colors.text,
    lineHeight: 20,
    flexWrap: "wrap", 
  },
  error: {
    color: Theme.colors.danger,
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
