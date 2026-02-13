import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

const LeadDetailScreen = ({ route, navigation }) => {
    const { item } = route.params;
    const { addNotification } = useNotifications();

    const handleDelete = () => {
        Alert.alert("Delete Lead", "Are you sure you want to delete this lead?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await api.delete(`/leads/${item.Id}`);
                        addNotification({ type: "crud", title: "Lead Deleted", message: `${item.FirstName || ""} ${item.LastName || ""} was deleted.` });
                        navigation.goBack();
                    } catch (e) {
                        Alert.alert("Error", "Failed to delete lead");
                    }
                }
            }
        ]);
    };

    const fields = [
        { label: "First Name", value: item.FirstName, icon: "account" },
        { label: "Last Name", value: item.LastName, icon: "account" },
        { label: "Company", value: item.Company, icon: "office-building" },
        { label: "Title", value: item.Title, icon: "badge-account" },
        { label: "Email", value: item.Email, icon: "email" },
        { label: "Phone", value: item.Phone, icon: "phone" },
        { label: "Mobile", value: item.MobilePhone, icon: "cellphone" },
        { label: "Status", value: item.Status, icon: "progress-check" },
        { label: "Lead Source", value: item.LeadSource, icon: "source-branch" },
        { label: "Industry", value: item.Industry, icon: "factory" },
        { label: "Revenue", value: item.AnnualRevenue ? `$${Number(item.AnnualRevenue).toLocaleString()}` : null, icon: "currency-usd" },
        { label: "Employees", value: item.NumberOfEmployees, icon: "account-group" },
    ];

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <ScrollView style={styles.scroll}>
                {/* Header */}
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#ffffff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Lead Details</Text>
                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            style={styles.editBtn}
                            onPress={() => navigation.navigate("LeadForm", { item, editMode: true })}
                        >
                            <MaterialCommunityIcons name="pencil" size={18} color="#818cf8" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                            <MaterialCommunityIcons name="trash-can-outline" size={18} color="#f87171" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Name Card */}
                <View style={styles.nameCard}>
                    <View style={styles.avatarCircle}>
                        <Text style={styles.avatarText}>
                            {(item.FirstName?.[0] || "")}{(item.LastName?.[0] || "")}
                        </Text>
                    </View>
                    <Text style={styles.nameText}>{`${item.FirstName || ""} ${item.LastName || ""}`.trim()}</Text>
                    <Text style={styles.companyText}>{item.Company || "—"}</Text>
                    {item.Status && (
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>{item.Status}</Text>
                        </View>
                    )}
                </View>

                {/* Fields */}
                <View style={styles.fieldsCard}>
                    {fields.map((f, i) => f.value ? (
                        <View key={i} style={[styles.fieldRow, i < fields.length - 1 && styles.fieldBorder]}>
                            <View style={styles.fieldIconWrap}>
                                <MaterialCommunityIcons name={f.icon} size={16} color="#6366f1" />
                            </View>
                            <View style={styles.fieldContent}>
                                <Text style={styles.fieldLabel}>{f.label}</Text>
                                <Text style={styles.fieldValue}>{String(f.value)}</Text>
                            </View>
                        </View>
                    ) : null)}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0B0F19" },
    scroll: { flex: 1 },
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
    avatarCircle: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: "#4f46e5",
        alignItems: "center", justifyContent: "center", marginBottom: 16,
    },
    avatarText: { fontSize: 22, fontWeight: "800", color: "#fff" },
    nameText: { fontSize: 22, fontWeight: "800", color: "#fff", letterSpacing: -0.3 },
    companyText: { fontSize: 14, color: "#94a3b8", marginTop: 4 },
    statusBadge: {
        marginTop: 12, paddingHorizontal: 14, paddingVertical: 6,
        borderRadius: 20, backgroundColor: "rgba(99,102,241,0.1)",
        borderWidth: 1, borderColor: "rgba(99,102,241,0.15)",
    },
    statusText: { color: "#818cf8", fontSize: 12, fontWeight: "700", textTransform: "uppercase" },
    fieldsCard: {
        marginHorizontal: 16, marginTop: 16, backgroundColor: "rgba(255,255,255,0.03)",
        borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", padding: 4,
    },
    fieldRow: { flexDirection: "row", alignItems: "center", padding: 16 },
    fieldBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.04)" },
    fieldIconWrap: {
        width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(99,102,241,0.1)",
        alignItems: "center", justifyContent: "center",
    },
    fieldContent: { marginLeft: 14, flex: 1 },
    fieldLabel: { color: "#64748b", fontSize: 11, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.3 },
    fieldValue: { color: "#e2e8f0", fontSize: 15, fontWeight: "500", marginTop: 2 },
});

export default LeadDetailScreen;
