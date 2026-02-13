import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

// Salesforce standard Opportunity stages
const STAGE_OPTIONS = ["Prospecting", "Qualification", "Needs Analysis", "Value Proposition", "Id. Decision Makers", "Perception Analysis", "Proposal/Price Quote", "Negotiation/Review", "Closed Won", "Closed Lost"];

const Picker = ({ label, value, options, onSelect, icon }) => {
    const [open, setOpen] = useState(false);
    return (
        <View style={s.fieldGroup}>
            <Text style={s.label}>{label}</Text>
            <TouchableOpacity style={s.inputRow} onPress={() => setOpen(!open)}>
                <MaterialCommunityIcons name={icon} size={16} color="#6366f1" />
                <Text style={[s.input, { paddingVertical: 0 }]}>{value || "Select..."}</Text>
                <MaterialCommunityIcons name={open ? "chevron-up" : "chevron-down"} size={16} color="#475569" />
            </TouchableOpacity>
            {open && (
                <View style={s.pickerDropdown}>
                    <ScrollView style={{ maxHeight: 250 }} nestedScrollEnabled>
                        {options.map(opt => (
                            <TouchableOpacity key={opt} style={[s.pickerItem, value === opt && s.pickerItemActive]}
                                onPress={() => { onSelect(opt); setOpen(false); }}>
                                <Text style={[s.pickerItemText, value === opt && s.pickerItemTextActive]}>{opt}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}
        </View>
    );
};

const OpportunityFormScreen = ({ route, navigation }) => {
    const editMode = route.params?.editMode;
    const existing = route.params?.item;
    const { addNotification } = useNotifications();

    const [form, setForm] = useState({
        name: existing?.Name || existing?.name || "",
        stageName: existing?.StageName || existing?.stageName || "Prospecting",
        amount: existing?.Amount != null ? String(existing.Amount) : "",
        closeDate: existing?.CloseDate ? existing.CloseDate.split("T")[0] : "",
        region: existing?.Region__c || existing?.region || "",
    });
    const [loading, setLoading] = useState(false);

    const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        if (!form.name || !form.stageName || !form.closeDate) {
            Alert.alert("Required", "Name, Stage, and Close Date are required.");
            return;
        }
        if (!form.region) {
            Alert.alert("Required", "Region is required.");
            return;
        }
        setLoading(true);
        try {
            const payload = { ...form, amount: form.amount ? Number(form.amount) : 0 };
            if (editMode && existing?.Id) {
                // Backend uses PATCH not PUT
                await api.patch(`/opportunities/${existing.Id}`, payload);
                addNotification({ type: "crud", title: "Opportunity Updated", message: `${form.name} updated.` });
            } else {
                await api.post("/opportunities", payload);
                addNotification({ type: "crud", title: "Opportunity Created", message: `${form.name} created.` });
            }
            navigation.goBack();
        } catch (e) {
            const msg = e.response?.data?.message || e.response?.data?.errors?.join(", ") || "Operation failed";
            Alert.alert("Error", typeof msg === "string" ? msg : JSON.stringify(msg));
        } finally { setLoading(false); }
    };

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <View style={s.headerRow}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <MaterialCommunityIcons name="close" size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={s.headerTitle}>{editMode ? "Edit Opportunity" : "New Opportunity"}</Text>
                <TouchableOpacity style={s.saveBtn} onPress={handleSubmit} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.saveBtnText}>Save</Text>}
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.scrollContent}>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Opportunity Name *</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="briefcase" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="New Deal Q1" placeholderTextColor="#475569"
                            value={form.name} onChangeText={v => update("name", v)} />
                    </View>
                </View>
                <Picker label="Stage *" value={form.stageName} options={STAGE_OPTIONS} onSelect={v => update("stageName", v)} icon="progress-check" />
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Amount ($)</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="currency-usd" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="25000" placeholderTextColor="#475569"
                            value={form.amount} onChangeText={v => update("amount", v)} keyboardType="numeric" />
                    </View>
                </View>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Close Date * (YYYY-MM-DD)</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="calendar" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="2026-03-31" placeholderTextColor="#475569"
                            value={form.closeDate} onChangeText={v => update("closeDate", v)} />
                    </View>
                </View>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Region *</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="map-marker" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="North America" placeholderTextColor="#475569"
                            value={form.region} onChangeText={v => update("region", v)} />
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
    pickerDropdown: { backgroundColor: "rgba(15,18,28,0.98)", borderRadius: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", marginTop: 6, overflow: "hidden" },
    pickerItem: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.04)" },
    pickerItemActive: { backgroundColor: "rgba(99,102,241,0.1)" },
    pickerItemText: { color: "#94a3b8", fontSize: 14 },
    pickerItemTextActive: { color: "#818cf8", fontWeight: "600" },
});

export default OpportunityFormScreen;
