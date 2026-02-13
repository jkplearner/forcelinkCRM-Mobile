import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { API_BASE_URL } from "../config/constants";

const { width: SCREEN_W } = Dimensions.get("window");

const HomeScreen = ({ navigation }) => {
    const [pinging, setPinging] = useState(true);

    // Wake up backend on mount (same as web HomePage)
    useEffect(() => {
        const pingBackend = async () => {
            try {
                const baseUrl = API_BASE_URL.replace(/\/api$/, "");
                await fetch(baseUrl);
            } catch (e) {
                console.log("Backend wake-up ping:", e.message);
            } finally {
                setPinging(false);
            }
        };
        pingBackend();
    }, []);

    return (
        <SafeAreaView style={s.container} edges={["top", "bottom"]}>
            <View style={s.content}>
                {/* Logo */}
                <View style={s.logoWrap}>
                    <View style={s.logoBox}>
                        <MaterialCommunityIcons name="link-variant" size={32} color="#fff" />
                    </View>
                    <Text style={s.logoText}>ForceLink CRM</Text>
                </View>

                {/* Badge */}
                <View style={s.badge}>
                    <View style={s.pingDot}>
                        {pinging ? (
                            <ActivityIndicator size="small" color="#818cf8" />
                        ) : (
                            <View style={s.pingDotInner} />
                        )}
                    </View>
                    <Text style={s.badgeText}>
                        {pinging ? "Waking up server..." : "Powered by Gemini AI & Salesforce"}
                    </Text>
                </View>

                {/* Headline */}
                <Text style={s.headline}>
                    Simplify Salesforce.{"\n"}
                    <Text style={s.headlineGradient}>Amplify Productivity.</Text>
                </Text>

                {/* Subheadline */}
                <Text style={s.subheadline}>
                    ForceLink CRM bridges the gap between Salesforce complexity and user efficiency.
                    Track leads, view insights, and make decisions faster — powered by Gemini AI.
                </Text>

                {/* Feature Card */}
                <View style={s.featureCard}>
                    <Text style={s.featureTitle}>Why ForceLink?</Text>
                    <Text style={s.featureText}>
                        "Employees often find Salesforce overwhelming. ForceLink simplifies this,
                        giving you a clean, focused interface with automatic insights, task summaries,
                        and natural-language assistance."
                    </Text>
                </View>

                {/* CTA Buttons */}
                <View style={s.ctaRow}>
                    <TouchableOpacity
                        style={s.primaryBtn}
                        activeOpacity={0.85}
                        onPress={() => navigation.navigate("Signup")}
                    >
                        <Text style={s.primaryBtnText}>Get Started Free</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={s.secondaryBtn}
                        activeOpacity={0.85}
                        onPress={() => navigation.navigate("Login")}
                    >
                        <Text style={s.secondaryBtnText}>Log In</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#000" },
    content: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },

    logoWrap: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 28 },
    logoBox: {
        width: 48, height: 48, borderRadius: 14,
        backgroundColor: "#4f46e5", alignItems: "center", justifyContent: "center",
        shadowColor: "#6366f1", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
    },
    logoText: { fontSize: 24, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },

    badge: {
        flexDirection: "row", alignItems: "center", gap: 8,
        paddingHorizontal: 16, paddingVertical: 8,
        borderRadius: 20, borderWidth: 1,
        borderColor: "rgba(99,102,241,0.3)", backgroundColor: "rgba(99,102,241,0.1)",
        marginBottom: 24,
    },
    pingDot: { width: 16, height: 16, alignItems: "center", justifyContent: "center" },
    pingDotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#6366f1" },
    badgeText: { color: "#a5b4fc", fontSize: 13, fontWeight: "600" },

    headline: { fontSize: 36, fontWeight: "800", color: "#fff", textAlign: "center", lineHeight: 44, letterSpacing: -1, marginBottom: 16 },
    headlineGradient: { color: "#818cf8" },

    subheadline: { fontSize: 15, color: "#94a3b8", textAlign: "center", lineHeight: 24, marginBottom: 28, maxWidth: SCREEN_W * 0.85 },

    featureCard: {
        width: "100%", backgroundColor: "rgba(255,255,255,0.04)",
        borderRadius: 24, padding: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
        marginBottom: 32,
    },
    featureTitle: { fontSize: 16, fontWeight: "700", color: "#fff", textAlign: "center", marginBottom: 10 },
    featureText: { fontSize: 14, color: "#94a3b8", fontStyle: "italic", textAlign: "center", lineHeight: 22 },

    ctaRow: { width: "100%", gap: 12 },
    primaryBtn: {
        width: "100%", paddingVertical: 16, borderRadius: 28,
        backgroundColor: "#4f46e5", alignItems: "center",
        shadowColor: "#6366f1", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16,
    },
    primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
    secondaryBtn: {
        width: "100%", paddingVertical: 16, borderRadius: 28,
        backgroundColor: "rgba(255,255,255,0.05)", alignItems: "center",
        borderWidth: 1, borderColor: "rgba(255,255,255,0.1)",
    },
    secondaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default HomeScreen;
