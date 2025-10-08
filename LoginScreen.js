import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage'; // <-- ติดตั้งแพ็กเกจนี้
import Theme from './styles/theme';

const API_KEY = Constants.expoConfig.extra.API_KEY;

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('https://cis.kku.ac.th/api/classroom/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
        },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (result?.data?.token) {
        // เก็บ token ใน AsyncStorage
        await AsyncStorage.setItem('token', result.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(result.data));

        // ส่งข้อมูลไปหน้าโปรไฟล์
        onLogin(result.data);
      } else {
        setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');        
      }
    } catch (e) {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
    setLoading(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: Theme.colors.background }]}> 
      <View style={styles.card}>
        <Text style={[styles.title, { color: Theme.colors.primary }]}>เข้าสู่ระบบ</Text>

        <TextInput
          placeholder="อีเมล"
          placeholderTextColor="#9aa4b2"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          placeholder="รหัสผ่าน"
          placeholderTextColor="#9aa4b2"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.8 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: Theme.spacing.page },
  card: {
    backgroundColor: Theme.colors.card,
    padding: Theme.layout?.cardPadding || 16,
    borderRadius: Theme.layout?.borderRadius || 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 2,
  },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e6edf3',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: Theme.colors.text,
  },
  button: { backgroundColor: Theme.colors.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: Theme.colors.white, fontSize: 16, fontWeight: '700' },
  error: { color: Theme.colors.danger, marginTop: 8, textAlign: 'center' },
});
