import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

const TYPE_OPTIONS = ["Prospect", "Customer - Direct", "Customer - Channel", "Channel Partner / Reseller", "Installation Partner", "Technology Partner", "Other"];
const OWNERSHIP_OPTIONS = ["Public", "Private", "Subsidiary", "Other"];
const INDUSTRY_OPTIONS = ["Agriculture", "Apparel", "Banking", "Biotechnology", "Chemicals", "Communications", "Construction", "Consulting", "Education", "Electronics", "Energy", "Engineering", "Entertainment", "Environmental", "Finance", "Food & Beverage", "Government", "Healthcare", "Hospitality", "Insurance", "Machinery", "Manufacturing", "Media", "Not For Profit", "Recreation", "Retail", "Shipping", "Technology", "Telecommunications", "Transportation", "Utilities", "Other"];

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
                    <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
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

const AccountFormScreen = ({ route, navigation }) => {
    const editMode = route.params?.editMode;
    const existing = route.params?.item;
    const { addNotification } = useNotifications();

    const [form, setForm] = useState({
        name: existing?.Name || existing?.name || "",
        phone: existing?.Phone || existing?.phone || "",
        industry: existing?.Industry || existing?.industry || "",
        type: existing?.Type || existing?.type || "",
        ownership: existing?.Ownership || existing?.ownership || "",
        website: existing?.Website || existing?.website || "",
    });
    const [loading, setLoading] = useState(false);

    const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        if (!form.name) { Alert.alert("Required", "Account Name is required."); return; }
        setLoading(true);
        try {
            if (editMode && existing?.Id) {
                // Backend uses PATCH not PUT
                await api.patch(`/accounts/${existing.Id}`, form);
                addNotification({ type: "crud", title: "Account Updated", message: `${form.name} updated.` });
            } else {
                await api.post("/accounts", form);
                addNotification({ type: "crud", title: "Account Created", message: `${form.name} created.` });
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
                <Text style={s.headerTitle}>{editMode ? "Edit Account" : "New Account"}</Text>
                <TouchableOpacity style={s.saveBtn} onPress={handleSubmit} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.saveBtnText}>Save</Text>}
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.scrollContent}>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Account Name *</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="office-building" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="Acme Corp" placeholderTextColor="#475569"
                            value={form.name} onChangeText={v => update("name", v)} />
                    </View>
                </View>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Phone</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="phone" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="+1 555 000 0000" placeholderTextColor="#475569"
                            value={form.phone} onChangeText={v => update("phone", v)} keyboardType="phone-pad" />
                    </View>
                </View>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Website</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="web" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="https://acme.com" placeholderTextColor="#475569"
                            value={form.website} onChangeText={v => update("website", v)} autoCapitalize="none" />
                    </View>
                </View>
                <Picker label="Type" value={form.type} options={TYPE_OPTIONS} onSelect={v => update("type", v)} icon="tag" />
                <Picker label="Ownership" value={form.ownership} options={OWNERSHIP_OPTIONS} onSelect={v => update("ownership", v)} icon="shield-account" />
                <Picker label="Industry" value={form.industry} options={INDUSTRY_OPTIONS} onSelect={v => update("industry", v)} icon="factory" />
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

export default AccountFormScreen;
