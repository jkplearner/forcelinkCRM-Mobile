import React, { useState, useRef } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    ScrollView, KeyboardAvoidingView, Platform,
    ActivityIndicator, StyleSheet
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { COLORS } from "../config/constants";

const AIScreen = () => {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([
        {
            type: "ai",
            text: "Hello! I can help with CRM and business-related questions. Share the relevant details, and I will help analyze them."
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollViewRef = useRef();

    const handleSend = async () => {
        if (!question.trim()) return;

        const userMsg = question.trim();
        setMessages(prev => [...prev, { type: "user", text: userMsg }]);
        setQuestion("");
        setIsTyping(true);

        try {
            // Backend expects { prompt }, returns { answer }
            const response = await api.post("/ai/ask", { prompt: userMsg });
            setMessages(prev => [...prev, { type: "ai", text: response.data.answer || "No response received." }]);
        } catch (error) {
            setMessages(prev => [...prev, { type: "ai", text: "AI is temporarily unavailable. Please try again in a moment." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Chat Header */}
            <View style={styles.chatHeader}>
                <View style={styles.headerIconWrap}>
                    <MaterialCommunityIcons name="creation" size={22} color="#34d399" />
                </View>
                <View style={styles.headerTextWrap}>
                    <Text style={styles.headerTitle}>ForceLink AI</Text>
                    <View style={styles.statusRow}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>Business & CRM Assistant</Text>
                    </View>
                </View>
            </View>

            {/* Messages */}
            <ScrollView
                style={styles.messagesScroll}
                contentContainerStyle={styles.messagesContent}
                ref={scrollViewRef}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.map((msg, idx) => {
                    const isUser = msg.type === "user";
                    return (
                        <View key={idx} style={[styles.msgRow, isUser && styles.msgRowUser]}>
                            <View style={[styles.avatar, isUser ? styles.avatarUser : styles.avatarAi]}>
                                <MaterialCommunityIcons
                                    name={isUser ? "account" : "robot"}
                                    size={16}
                                    color="#ffffff"
                                />
                            </View>
                            <View style={styles.bubbleCol}>
                                <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}>
                                    <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextAi]}>
                                        {msg.text}
                                    </Text>
                                </View>
                                <Text style={[styles.bubbleLabel, isUser && styles.bubbleLabelUser]}>
                                    {isUser ? "You" : "ForceLink AI"}
                                </Text>
                            </View>
                        </View>
                    );
                })}
                {isTyping && (
                    <View style={styles.typingWrap}>
                        <View style={styles.typingBubble}>
                            <ActivityIndicator color={COLORS.primary} size="small" />
                            <Text style={styles.typingText}>Thinking…</Text>
                        </View>
                    </View>
                )}
                <View style={{ height: 16 }} />
            </ScrollView>

            {/* Input */}
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
            >
                <View style={styles.inputBar}>
                    <TextInput
                        style={styles.input}
                        placeholder="Ask about your CRM data…"
                        placeholderTextColor="#475569"
                        value={question}
                        onChangeText={setQuestion}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendBtn, question.trim() ? styles.sendBtnActive : styles.sendBtnInactive]}
                        onPress={handleSend}
                        disabled={!question.trim() || isTyping}
                        activeOpacity={0.8}
                    >
                        <MaterialCommunityIcons
                            name="send"
                            size={20}
                            color={question.trim() ? "#ffffff" : "#475569"}
                        />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B0F19",
    },
    chatHeader: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.05)",
        backgroundColor: "rgba(255,255,255,0.02)",
    },
    headerIconWrap: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: "rgba(16,185,129,0.12)",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "rgba(16,185,129,0.15)",
    },
    headerTextWrap: {
        marginLeft: 12,
    },
    headerTitle: {
        fontWeight: "700",
        fontSize: 17,
        color: "#ffffff",
        letterSpacing: -0.3,
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 3,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: "#10b981",
        marginRight: 6,
    },
    statusText: {
        fontSize: 11,
        color: "#64748b",
        fontWeight: "500",
    },
    messagesScroll: {
        flex: 1,
        paddingHorizontal: 16,
    },
    messagesContent: {
        paddingTop: 20,
    },
    msgRow: {
        flexDirection: "row",
        marginBottom: 20,
        alignItems: "flex-start",
    },
    msgRowUser: {
        flexDirection: "row-reverse",
    },
    avatar: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarUser: {
        backgroundColor: "#4f46e5",
    },
    avatarAi: {
        backgroundColor: "rgba(16,185,129,0.2)",
    },
    bubbleCol: {
        maxWidth: "80%",
        marginHorizontal: 10,
    },
    bubble: {
        padding: 14,
        borderRadius: 18,
    },
    bubbleUser: {
        backgroundColor: "#4f46e5",
        borderTopRightRadius: 4,
    },
    bubbleAi: {
        backgroundColor: "rgba(255,255,255,0.04)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
        borderTopLeftRadius: 4,
    },
    bubbleText: {
        fontSize: 14,
        lineHeight: 22,
    },
    bubbleTextUser: {
        color: "#ffffff",
        fontWeight: "500",
    },
    bubbleTextAi: {
        color: "#e2e8f0",
    },
    bubbleLabel: {
        fontSize: 9,
        color: "#475569",
        marginTop: 6,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginLeft: 4,
    },
    bubbleLabelUser: {
        textAlign: "right",
        marginRight: 4,
        marginLeft: 0,
    },
    typingWrap: {
        marginBottom: 12,
    },
    typingBubble: {
        backgroundColor: "rgba(255,255,255,0.04)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
        padding: 14,
        borderRadius: 18,
        borderTopLeftRadius: 4,
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 10,
    },
    typingText: {
        color: "#94a3b8",
        fontSize: 13,
    },
    inputBar: {
        padding: 16,
        paddingBottom: 28,
        backgroundColor: "#0B0F19",
        borderTopWidth: 1,
        borderTopColor: "rgba(255,255,255,0.05)",
        flexDirection: "row",
        alignItems: "center",
    },
    input: {
        flex: 1,
        backgroundColor: "rgba(255,255,255,0.04)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
        borderRadius: 18,
        paddingHorizontal: 18,
        paddingVertical: 12,
        marginRight: 10,
        color: "#ffffff",
        fontSize: 15,
        maxHeight: 100,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    sendBtnActive: {
        backgroundColor: "#4f46e5",
    },
    sendBtnInactive: {
        backgroundColor: "rgba(255,255,255,0.06)",
    },
});

export default AIScreen;
