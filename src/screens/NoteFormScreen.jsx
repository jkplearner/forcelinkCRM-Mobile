import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

// NOTE: Backend noteController has NO update endpoint — only create, get, delete.
// Edit mode is disabled for notes.

const NoteFormScreen = ({ route, navigation }) => {
    const existing = route.params?.item;
    const editMode = false; // Backend has no update endpoint for notes
    const { addNotification } = useNotifications();

    const [form, setForm] = useState({
        title: existing?.title || existing?.Title || "",
        content: existing?.content || existing?.Body || "",
        relatedSfId: existing?.relatedSfId || existing?.ParentId || "",
    });
    const [loading, setLoading] = useState(false);

    const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        // Backend requires: content (required), relatedSfId (required), title (optional)
        if (!form.content) { Alert.alert("Required", "Content is required."); return; }
        if (!form.relatedSfId) { Alert.alert("Required", "Related Account ID is required."); return; }
        setLoading(true);
        try {
            // Backend route: POST /api/notes (not /notes/:id)
            // Body: { title, content, relatedSfId }
            await api.post("/notes", {
                title: form.title,
                content: form.content,
                relatedSfId: form.relatedSfId,
            });
            addNotification({ type: "crud", title: "Note Created", message: `"${form.title || "Note"}" created.` });
            navigation.goBack();
        } catch (e) {
            const msg = e.response?.data?.message || "Operation failed";
            Alert.alert("Error", typeof msg === "string" ? msg : JSON.stringify(msg));
        } finally { setLoading(false); }
    };

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <View style={s.headerRow}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <MaterialCommunityIcons name="close" size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={s.headerTitle}>New Note</Text>
                <TouchableOpacity style={s.saveBtn} onPress={handleSubmit} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.saveBtnText}>Save</Text>}
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.scrollContent}>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Title</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="format-title" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="Meeting Summary" placeholderTextColor="#475569"
                            value={form.title} onChangeText={v => update("title", v)} />
                    </View>
                </View>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Related Account ID *</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="link-variant" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="Salesforce Account ID" placeholderTextColor="#475569"
                            value={form.relatedSfId} onChangeText={v => update("relatedSfId", v)} autoCapitalize="none" />
                    </View>
                </View>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Content *</Text>
                    <View style={[s.inputRow, { alignItems: "flex-start", minHeight: 120 }]}>
                        <MaterialCommunityIcons name="text" size={16} color="#6366f1" style={{ marginTop: 4 }} />
                        <TextInput style={[s.input, { textAlignVertical: "top", minHeight: 100 }]}
                            placeholder="Write your note here..." placeholderTextColor="#475569"
                            value={form.content} onChangeText={v => update("content", v)}
                            multiline numberOfLines={5} />
                    </View>
                </View>
                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0B0F19" },
    headerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
    backBtn: { padding: 8, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.06)" },
    headerTitle: { flex: 1, fontSize: 18, fontWeight: "700", color: "#fff", marginLeft: 12 },
    saveBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, backgroundColor: "#4f46e5" },
    saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    scrollContent: { padding: 16 },
    fieldGroup: { marginBottom: 14 },
    label: { color: "#94a3b8", fontWeight: "600", fontSize: 11, marginBottom: 6, marginLeft: 4, textTransform: "uppercase", letterSpacing: 0.3 },
    inputRow: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.03)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13 },
    input: { flex: 1, color: "#fff", fontSize: 15, marginLeft: 12 },
});

export default NoteFormScreen;
