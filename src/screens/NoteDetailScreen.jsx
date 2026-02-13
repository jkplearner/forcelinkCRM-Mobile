import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

const NoteDetailScreen = ({ route, navigation }) => {
    const { item } = route.params;
    const { addNotification } = useNotifications();

    const handleDelete = () => {
        Alert.alert("Delete Note", "Are you sure?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await api.delete(`/notes/${item._id}`);
                        addNotification({ type: "crud", title: "Note Deleted", message: `"${item.title || "Note"}" was deleted.` });
                        navigation.goBack();
                    } catch (e) { Alert.alert("Error", "Failed to delete note"); }
                }
            }
        ]);
    };

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <ScrollView>
                <View style={s.headerRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                    </TouchableOpacity>
                    <Text style={s.headerTitle}>Note Details</Text>
                    <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
                        <MaterialCommunityIcons name="trash-can-outline" size={18} color="#f87171" />
                    </TouchableOpacity>
                </View>
                <View style={s.nameCard}>
                    <View style={[s.avatarCircle, { backgroundColor: "#f59e0b" }]}>
                        <MaterialCommunityIcons name="note-text" size={28} color="#fff" />
                    </View>
                    <Text style={s.nameText}>{item.Title || item.title || "Untitled Note"}</Text>
                    {item.CreatedDate && <Text style={s.subText}>{new Date(item.CreatedDate).toLocaleDateString()}</Text>}
                </View>
                <View style={s.contentCard}>
                    <Text style={s.bodyText}>{item.Body || item.content || "No content"}</Text>
                </View>
                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0B0F19" },
    headerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 },
    backBtn: { padding: 8, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.06)" },
    headerTitle: { flex: 1, fontSize: 18, fontWeight: "700", color: "#fff", marginLeft: 12 },
    headerActions: { flexDirection: "row", gap: 8 },
    editBtn: { padding: 10, borderRadius: 12, backgroundColor: "rgba(99,102,241,0.1)" },
    deleteBtn: { padding: 10, borderRadius: 12, backgroundColor: "rgba(239,68,68,0.1)" },
    nameCard: {
        alignItems: "center", marginHorizontal: 16, marginTop: 8, padding: 28,
        backgroundColor: "rgba(255,255,255,0.03)", borderRadius: 24,
        borderWidth: 1, borderColor: "rgba(255,255,255,0.06)",
    },
    avatarCircle: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: 16 },
    nameText: { fontSize: 22, fontWeight: "800", color: "#fff", letterSpacing: -0.3 },
    subText: { fontSize: 14, color: "#94a3b8", marginTop: 4 },
    contentCard: {
        marginHorizontal: 16, marginTop: 16, padding: 20,
        backgroundColor: "rgba(255,255,255,0.03)", borderRadius: 20,
        borderWidth: 1, borderColor: "rgba(255,255,255,0.06)",
    },
    bodyText: { color: "#e2e8f0", fontSize: 15, lineHeight: 24 },
});

export default NoteDetailScreen;
