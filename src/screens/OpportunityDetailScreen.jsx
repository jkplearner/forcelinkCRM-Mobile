import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

const OpportunityDetailScreen = ({ route, navigation }) => {
    const { item } = route.params;
    const { addNotification } = useNotifications();

    const handleDelete = () => {
        Alert.alert("Delete Opportunity", "Are you sure?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await api.delete(`/opportunities/${item.Id}`);
                        addNotification({ type: "crud", title: "Opportunity Deleted", message: `${item.Name || "Opportunity"} was deleted.` });
                        navigation.goBack();
                    } catch (e) { Alert.alert("Error", "Failed to delete opportunity"); }
                }
            }
        ]);
    };

    const fields = [
        { label: "Name", value: item.Name, icon: "briefcase" },
        { label: "Stage", value: item.StageName, icon: "progress-check" },
        { label: "Amount", value: item.Amount ? `$${Number(item.Amount).toLocaleString()}` : null, icon: "currency-usd" },
        { label: "Close Date", value: item.CloseDate ? new Date(item.CloseDate).toLocaleDateString() : null, icon: "calendar" },
    ];

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <ScrollView>
                <View style={s.headerRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                    </TouchableOpacity>
                    <Text style={s.headerTitle}>Opportunity Details</Text>
                    <View style={s.headerActions}>
                        <TouchableOpacity style={s.editBtn} onPress={() => navigation.navigate("OpportunityForm", { item, editMode: true })}>
                            <MaterialCommunityIcons name="pencil" size={18} color="#818cf8" />
                        </TouchableOpacity>
                        <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
                            <MaterialCommunityIcons name="trash-can-outline" size={18} color="#f87171" />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={s.nameCard}>
                    <View style={[s.avatarCircle, { backgroundColor: "#f59e0b" }]}>
                        <MaterialCommunityIcons name="briefcase-check" size={28} color="#fff" />
                    </View>
                    <Text style={s.nameText}>{item.Name || "Unnamed"}</Text>
                    <Text style={s.subText}>{item.StageName || "—"}</Text>
                    {item.Amount != null && (
                        <Text style={s.amountText}>${Number(item.Amount).toLocaleString()}</Text>
                    )}
                </View>
                <View style={s.fieldsCard}>
                    {fields.map((f, i) => f.value ? (
                        <View key={i} style={[s.fieldRow, i < fields.length - 1 && s.fieldBorder]}>
                            <View style={s.fieldIconWrap}><MaterialCommunityIcons name={f.icon} size={16} color="#6366f1" /></View>
                            <View style={s.fieldContent}>
                                <Text style={s.fieldLabel}>{f.label}</Text>
                                <Text style={s.fieldValue}>{String(f.value)}</Text>
                            </View>
                        </View>
                    ) : null)}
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
    amountText: { fontSize: 20, fontWeight: "800", color: "#10b981", marginTop: 8 },
    fieldsCard: {
        marginHorizontal: 16, marginTop: 16, backgroundColor: "rgba(255,255,255,0.03)",
        borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", padding: 4,
    },
    fieldRow: { flexDirection: "row", alignItems: "center", padding: 16 },
    fieldBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.04)" },
    fieldIconWrap: { width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(99,102,241,0.1)", alignItems: "center", justifyContent: "center" },
    fieldContent: { marginLeft: 14, flex: 1 },
    fieldLabel: { color: "#64748b", fontSize: 11, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.3 },
    fieldValue: { color: "#e2e8f0", fontSize: 15, fontWeight: "500", marginTop: 2 },
});

export default OpportunityDetailScreen;
