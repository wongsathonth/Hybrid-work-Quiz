import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Theme from '../styles/theme';

export default function AppHeader({ title, onLogout }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {onLogout ? (
        <TouchableOpacity onPress={onLogout} style={styles.logoutBtn} accessibilityLabel="Logout">
          <Ionicons name="log-out-outline" size={22} color={Theme.colors.white} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    backgroundColor: Theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    color: Theme.colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
  logoutBtn: {
    position: 'absolute',
    right: 12,
    padding: 10,
    top: 18,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
});
