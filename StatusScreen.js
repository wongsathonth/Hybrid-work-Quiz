import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Modal,
  Button,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";

const API_KEY = Constants.expoConfig.extra.API_KEY;
const BASE_URL = "https://cis.kku.ac.th";
const DEFAULT_AVATAR = "https://www.w3schools.com/howto/img_avatar.png";
import Theme from './styles/theme';

export default function StatusScreen({ user }) {
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [commentInputs, setCommentInputs] = useState({});

  // โหลด token จาก AsyncStorage
  useEffect(() => {
    const loadToken = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("token");
        if (storedToken) setToken(storedToken);
      } catch (e) {
        console.error("Error loading token:", e);
      }
    };
    loadToken();
  }, []);

  // Fetch posts
  const fetchPosts = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/classroom/status`, {
        method: "GET",
        headers: {
          accept: "application/json",
          "x-api-key": API_KEY,
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      const serverPosts = data.data ? (Array.isArray(data.data) ? data.data : [data.data]) : [];

      // ปรับ hasLiked และ image
      const mergedPosts = serverPosts.map((sp) => {
        const userLiked =
          sp.like?.some((l) =>
            typeof l === "object" ? l.email === user.email : l === user._id
          ) || false;

        const createdByImage =
          sp.createdBy?.image?.startsWith("http")
            ? sp.createdBy.image
            : sp.createdBy?.image
            ? `${BASE_URL}${sp.createdBy.image}`
            : DEFAULT_AVATAR;

        return { ...sp, hasLiked: userLiked, createdBy: { ...sp.createdBy, image: createdByImage } };
      });

      // แก้ไข comment images
      mergedPosts.forEach((p) => {
        p.comment = (p.comment || []).map((c) => {
          const avatarUrl =
            c.createdBy?.image?.startsWith("http")
              ? c.createdBy.image
              : c.createdBy?.image
              ? `${BASE_URL}${c.createdBy.image}`
              : DEFAULT_AVATAR;
          return { ...c, createdBy: { ...c.createdBy, image: avatarUrl } };
        });
      });

      setPosts(mergedPosts);
    } catch (err) {
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

useFocusEffect(
  React.useCallback(() => {
    const fetchData = async () => {
      await fetchPosts();
    };
    fetchData();
  }, [token, user])
);


  // Post status
  const handlePost = async () => {
    if (!status.trim() || !token) return;
    try {
      const res = await fetch(`${BASE_URL}/api/classroom/status`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "x-api-key": API_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: status }),
      });
      const data = await res.json();
      if (data && data.data) {
        const postedBy = data.data.createdBy;
        const avatarUrl = postedBy?.image?.startsWith("http")
          ? postedBy.image
          : postedBy?.image
          ? `${BASE_URL}${postedBy.image}`
          : DEFAULT_AVATAR;

        const newPost = {
          ...data.data,
          createdBy: { ...postedBy, image: avatarUrl },
          comment: [],
          like: [],
          hasLiked: false,
        };

        setPosts([newPost, ...posts]);
        setStatus("");
        setModalVisible(false);
      }
    } catch (err) {
      console.error("Error posting status:", err);
    }
  };

  // Toggle like
  const toggleLike = async (postId, hasLiked) => {
    if (!token) return;
    const postIndex = posts.findIndex((p) => p._id === postId);
    if (postIndex === -1) return;
    const newPosts = [...posts];
    const post = newPosts[postIndex];

    try {
      if (!hasLiked) {
        await fetch(`${BASE_URL}/api/classroom/like`, {
          method: "POST",
          headers: {
            accept: "application/json",
            "x-api-key": API_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ statusId: postId }),
        });
        post.hasLiked = true;
        post.like = [...(post.like || []), user._id];
      } else {
        await fetch(`${BASE_URL}/api/classroom/like`, {
          method: "DELETE",
          headers: {
            accept: "application/json",
            "x-api-key": API_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ statusId: postId }),
        });
        post.hasLiked = false;
        post.like = (post.like || []).filter((l) => l !== user._id);
      }
      setPosts(newPosts);
    } catch (err) {
      console.error("Like/Unlike error:", err);
    }
  };

  // Add comment
  const addComment = async (postId) => {
    if (!token) return;
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    const postIndex = posts.findIndex((p) => p._id === postId);
    if (postIndex === -1) return;

    const newPosts = [...posts];
    const newComment = {
      _id: Date.now().toString(),
      content: text,
      createdBy: {
        email: user.email,
        image:
          user.image?.startsWith("http")
            ? user.image
            : user.image
            ? `${BASE_URL}${user.image}`
            : DEFAULT_AVATAR,
      },
      createdAt: new Date().toISOString(),
    };

    try {
      await fetch(`${BASE_URL}/api/classroom/comment`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "x-api-key": API_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: text, statusId: postId }),
      });

      newPosts[postIndex].comment = [
        ...(newPosts[postIndex].comment || []),
        newComment,
      ];
      setPosts(newPosts);
      setCommentInputs({ ...commentInputs, [postId]: "" });
    } catch (err) {
      console.error("Add comment error:", err);
    }
  };

  // Delete post
  const deletePost = async (postId) => {
    if (!token) return;
    const postIndex = posts.findIndex((p) => p._id === postId);
    if (postIndex === -1) return;

    try {
      const res = await fetch(`${BASE_URL}/api/classroom/status/${postId}`, {
        method: "DELETE",
        headers: {
          accept: "application/json",
          "x-api-key": API_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        setPosts(posts.filter((p) => p._id !== postId));
      } else {
        console.error("Failed to delete post:", res.status);
      }
    } catch (err) {
      console.error("Error deleting post:", err);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
        <Text style={{ marginTop: 8, color: Theme.colors.muted }}>Loading posts...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Theme.colors.background }]}>
  <Text style={[styles.title, { color: Theme.colors.primary }]}>FEED</Text>

      <FlatList
        style={{ marginTop: 16 }}
        data={posts}
        keyExtractor={(post) => post._id}
        renderItem={({ item }) => {
          const likeCount = item.like ? item.like.length : 0;

          return (
            <View style={[styles.card, { backgroundColor: Theme.colors.card }] }>
              {/* Header */}
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                <Image
                  source={{ uri: item.createdBy?.image || DEFAULT_AVATAR }}
                  style={styles.avatar}
                />
                <View>
                  <Text style={styles.author}>{item.createdBy?.email || "User"}</Text>
                  <Text style={styles.time}>
                    {new Date(item.createdAt).toLocaleString()}
                  </Text>
                </View>
              </View>

              {/* Content */}
              <Text style={styles.content}>{item.content}</Text>

              {/* Actions */}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  onPress={() => toggleLike(item._id, item.hasLiked)}
                  style={{ flexDirection: "row", alignItems: "center", marginRight: 15 }}
                >
                  <Ionicons
                    name={item.hasLiked ? "heart" : "heart-outline"}
                    size={20}
                    color={item.hasLiked ? Theme.colors.danger : Theme.colors.muted}
                  />
                  <Text style={{ marginLeft: 6, color: Theme.colors.muted }}>
                    {likeCount} {likeCount === 1 ? "like" : "likes"}
                  </Text>
                </TouchableOpacity>

                {item.createdBy?._id === user._id && (
                  <TouchableOpacity onPress={() => deletePost(item._id)}>
                    <Ionicons name="trash" size={20} color={Theme.colors.danger} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Comments */}
              {item.comment?.map((c) => (
                <View key={c._id} style={styles.comment}>
                  <Image source={{ uri: c.createdBy?.image || DEFAULT_AVATAR }} style={styles.commentAvatar} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.commentAuthor, { color: Theme.colors.text }]}>{c.createdBy?.email || "User"}</Text>
                    <Text style={[styles.commentContent, { color: Theme.colors.text }]}>{c.content}</Text>
                  </View>
                </View>
              ))}

              {/* Add Comment */}
              <View style={styles.commentInputContainer}>
                <TextInput
                  style={[styles.commentInput, { backgroundColor: '#f8fafc' }]}
                  placeholder="Write a comment..."
                  placeholderTextColor={Theme.colors.muted}
                  value={commentInputs[item._id] || ""}
                  onChangeText={(text) =>
                    setCommentInputs({ ...commentInputs, [item._id]: text })
                  }
                />
                <TouchableOpacity style={styles.sendBtn} onPress={() => addComment(item._id)}>
                  <Text style={{ color: Theme.colors.white }}>Send</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* Floating Add Post Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        accessibilityLabel="Add post"
      >
        <Ionicons name="add" size={28} color={Theme.colors.white} />
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: "600", marginBottom: 8, color: Theme.colors.text }}>New Post</Text>
            <TextInput
              style={[styles.commentInput, { minHeight: 100, backgroundColor: '#f8fafc' }]}
              placeholder="Write your post..."
              placeholderTextColor={Theme.colors.muted}
              multiline
              value={status}
              onChangeText={setStatus}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: Theme.colors.primary }]} onPress={handlePost}>
                <Text style={{ color: Theme.colors.white }}>Post</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: Theme.colors.danger }]} onPress={() => setModalVisible(false)}>
                <Text style={{ color: Theme.colors.white }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background, padding: Theme.spacing.page },
  title: { fontSize: 20, fontWeight: "700", textAlign: "center", marginVertical: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 10 },
  card: { backgroundColor: Theme.colors.card, borderRadius: 12, padding: 14, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 2 },
  author: { fontWeight: "600", fontSize: 14, color: Theme.colors.text },
  time: { fontSize: 11, color: Theme.colors.muted },
  content: { fontSize: 14, color: Theme.colors.text, marginVertical: 8 },
  cardActions: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  comment: { flexDirection: "row", alignItems: "flex-start", marginTop: 8 },
  commentAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  commentAuthor: { fontWeight: "600", fontSize: 12, color: Theme.colors.text },
  commentContent: { fontSize: 12, color: Theme.colors.text },
  commentInputContainer: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  commentInput: { flex: 1, borderWidth: 1, borderColor: "#e6edf3", borderRadius: 20, padding: 8, marginRight: 8, backgroundColor: "#f8fafc", fontSize: 12 },
  sendBtn: { backgroundColor: Theme.colors.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  modalContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.45)" },
  modalContent: { width: "92%", backgroundColor: Theme.colors.card, padding: 16, borderRadius: 12 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 6 },
  fab: {
    position: "absolute",
    bottom: 26,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
});
