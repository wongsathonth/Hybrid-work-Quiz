import React, { useState } from "react";
import { SafeAreaView, TextInput, Button, StyleSheet, View, Text } from "react-native";
import Constants from "expo-constants";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Theme from './styles/theme';

const API_KEY = Constants.expoConfig.extra.API_KEY;
const BASE_URL = 'https://cis.kku.ac.th';

export default function NewPostScreen({ onPosted }) {
	const [content, setContent] = useState('');
	const [loading, setLoading] = useState(false);

	const handlePost = async () => {
		const token = await AsyncStorage.getItem('token');
		if (!token || !content.trim()) return;
		setLoading(true);
		try {
			await fetch(`${BASE_URL}/api/classroom/status`, {
				method: 'POST',
				headers: {
					accept: 'application/json',
					'x-api-key': API_KEY,
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ content }),
			});
			setContent('');
			if (onPosted) onPosted();
		} catch (e) {
			console.error('Post error', e);
		}
		setLoading(false);
	};

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: Theme.colors.background }]}> 
			<View style={styles.card}>
				<Text style={[styles.label, { color: Theme.colors.text }]}>สร้างโพสต์ใหม่</Text>
				<TextInput
					value={content}
					onChangeText={setContent}
					multiline
					placeholder="What's on your mind?"
					style={styles.input}
				/>
				<Button title={loading ? 'Posting...' : 'Post'} onPress={handlePost} disabled={loading} />
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, padding: Theme.spacing.page },
	card: {
		backgroundColor: Theme.colors.card,
		padding: Theme.layout?.cardPadding || 14,
		borderRadius: Theme.layout?.borderRadius || 12,
		shadowColor: '#000',
		shadowOpacity: 0.04,
		shadowOffset: { width: 0, height: 4 },
		shadowRadius: 8,
		elevation: 2,
	},
	input: { minHeight: 120, backgroundColor: '#f8fafc', borderRadius: 10, padding: 12, marginBottom: 12, textAlignVertical: 'top' },
	label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
});

