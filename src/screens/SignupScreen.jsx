import React, { useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    KeyboardAvoidingView, Platform, ScrollView,
    Alert, ActivityIndicator, StyleSheet
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

const SignupScreen = ({ navigation }) => {
    const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const { signup } = useAuth();

    const handleSignup = async () => {
        if (!form.name || !form.email || !form.password || !form.confirmPassword) {
            Alert.alert("Error", "All fields are required");
            return;
        }
        if (form.password !== form.confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }
        if (form.password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        setIsSubmitting(true);
        const result = await signup({ name: form.name, email: form.email, password: form.password });
        setIsSubmitting(false);

        if (!result.success) {
            Alert.alert("Signup Failed", result.error);
        }
    };

    const updateField = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.flex}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} style={styles.flex}>
                    {/* Logo */}
                    <View style={styles.logoSection}>
                        <View style={styles.logoBox}>
                            <MaterialCommunityIcons name="link-variant" size={36} color="#ffffff" />
                        </View>
                        <Text style={styles.appTitle}>ForceLink CRM</Text>
                        <Text style={styles.appSubtitle}>Create your account to get started</Text>
                    </View>

                    {/* Form Card */}
                    <View style={styles.formCard}>
                        {/* Full Name */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Full Name</Text>
                            <View style={styles.inputRow}>
                                <MaterialCommunityIcons name="account-outline" size={18} color="#64748b" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="John Doe"
                                    placeholderTextColor="#475569"
                                    value={form.name}
                                    onChangeText={(t) => updateField("name", t)}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        {/* Email */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <View style={styles.inputRow}>
                                <MaterialCommunityIcons name="email-outline" size={18} color="#64748b" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="john@company.com"
                                    placeholderTextColor="#475569"
                                    value={form.email}
                                    onChangeText={(t) => updateField("email", t)}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Password */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputRow}>
                                <MaterialCommunityIcons name="lock-outline" size={18} color="#64748b" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor="#475569"
                                    value={form.password}
                                    onChangeText={(t) => updateField("password", t)}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <MaterialCommunityIcons
                                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20} color="#64748b"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Confirm Password</Text>
                            <View style={styles.inputRow}>
                                <MaterialCommunityIcons name="lock-check-outline" size={18} color="#64748b" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor="#475569"
                                    value={form.confirmPassword}
                                    onChangeText={(t) => updateField("confirmPassword", t)}
                                    secureTextEntry={!showConfirm}
                                />
                                <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                                    <MaterialCommunityIcons
                                        name={showConfirm ? "eye-off-outline" : "eye-outline"}
                                        size={20} color="#64748b"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Submit */}
                        <TouchableOpacity
                            style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
                            onPress={handleSignup}
                            disabled={isSubmitting}
                            activeOpacity={0.8}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#ffffff" />
                            ) : (
                                <View style={styles.submitRow}>
                                    <Text style={styles.submitText}>Create Account</Text>
                                    <MaterialCommunityIcons name="arrow-right" size={20} color="#ffffff" />
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Footer - Login Link */}
                    <TouchableOpacity
                        style={styles.switchLink}
                        onPress={() => navigation.navigate("Login")}
                    >
                        <Text style={styles.switchText}>
                            Already have an account? <Text style={styles.switchHighlight}>Log In</Text>
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>© 2026 ForceLink CRM. All rights reserved.</Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0B0F19" },
    flex: { flex: 1 },
    scrollContent: { flexGrow: 1, padding: 24, justifyContent: "center" },
    logoSection: { alignItems: "center", marginBottom: 28 },
    logoBox: {
        backgroundColor: "#4f46e5", padding: 14, borderRadius: 20,
        shadowColor: "#6366f1", shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
    },
    appTitle: { fontSize: 26, fontWeight: "800", color: "#ffffff", marginTop: 18, letterSpacing: -0.5 },
    appSubtitle: { color: "#94a3b8", marginTop: 6, fontSize: 14 },
    formCard: {
        backgroundColor: "rgba(15,18,24,0.8)", borderRadius: 24,
        borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: 24,
    },
    fieldGroup: { marginBottom: 16 },
    label: {
        color: "#94a3b8", fontWeight: "600", fontSize: 11, marginBottom: 6,
        marginLeft: 4, textTransform: "uppercase", letterSpacing: 0.5,
    },
    inputRow: {
        flexDirection: "row", alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.4)", borderWidth: 1,
        borderColor: "rgba(255,255,255,0.1)", borderRadius: 14,
        paddingHorizontal: 14, paddingVertical: 13,
    },
    input: { flex: 1, color: "#ffffff", fontSize: 15, marginLeft: 12 },
    submitBtn: {
        backgroundColor: "#4f46e5", paddingVertical: 16, borderRadius: 14, marginTop: 8,
        shadowColor: "#6366f1", shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25, shadowRadius: 12, elevation: 6,
    },
    submitBtnDisabled: { backgroundColor: "rgba(99,102,241,0.4)" },
    submitRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
    submitText: { color: "#ffffff", textAlign: "center", fontWeight: "700", fontSize: 16 },
    switchLink: { marginTop: 24, alignItems: "center" },
    switchText: { color: "#64748b", fontSize: 14 },
    switchHighlight: { color: "#818cf8", fontWeight: "600" },
    footer: { marginTop: "auto", paddingTop: 24 },
    footerText: { textAlign: "center", color: "#475569", fontSize: 12 },
});

export default SignupScreen;
