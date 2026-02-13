import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

const STATUS_OPTIONS = ["Open - Not Contacted", "Working - Contacted", "Closed - Converted", "Closed - Not Converted"];
const SOURCE_OPTIONS = ["Web", "Phone Inquiry", "Partner Referral", "Purchased List", "Other"];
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
                    {options.map(opt => (
                        <TouchableOpacity key={opt} style={[s.pickerItem, value === opt && s.pickerItemActive]}
                            onPress={() => { onSelect(opt); setOpen(false); }}>
                            <Text style={[s.pickerItemText, value === opt && s.pickerItemTextActive]}>{opt}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
};

const LeadFormScreen = ({ route, navigation }) => {
    const editMode = route.params?.editMode;
    const existing = route.params?.item;
    const { addNotification } = useNotifications();

    const [form, setForm] = useState({
        firstName: existing?.FirstName || existing?.firstName || "",
        lastName: existing?.LastName || existing?.lastName || "",
        company: existing?.Company || existing?.company || "",
        title: existing?.Title || existing?.title || "",
        email: existing?.Email || existing?.email || "",
        phone: existing?.Phone || existing?.phone || "",
        mobilePhone: existing?.MobilePhone || existing?.mobilePhone || "",
        leadSource: existing?.LeadSource || existing?.leadSource || "Web",
        industry: existing?.Industry || existing?.industry || "",
        status: existing?.Status || existing?.status || "Open - Not Contacted",
    });
    const [loading, setLoading] = useState(false);

    const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        if (!form.lastName || !form.company) {
            Alert.alert("Required", "Last Name and Company are required.");
            return;
        }
        if (!form.status) {
            Alert.alert("Required", "Status is required.");
            return;
        }
        setLoading(true);
        try {
            if (editMode && existing?.Id) {
                // Backend uses PATCH not PUT
                await api.patch(`/leads/${existing.Id}`, form);
                addNotification({ type: "crud", title: "Lead Updated", message: `${form.firstName} ${form.lastName} updated.` });
            } else {
                await api.post("/leads", form);
                addNotification({ type: "crud", title: "Lead Created", message: `${form.firstName} ${form.lastName} created.` });
            }
            navigation.goBack();
        } catch (e) {
            const msg = e.response?.data?.message || e.response?.data?.errors?.join(", ") || "Operation failed";
            Alert.alert("Error", typeof msg === "string" ? msg : JSON.stringify(msg));
        } finally {
            setLoading(false);
        }
    };

    const textFields = [
        { key: "firstName", label: "First Name", icon: "account", placeholder: "John" },
        { key: "lastName", label: "Last Name *", icon: "account", placeholder: "Doe" },
        { key: "company", label: "Company *", icon: "office-building", placeholder: "Acme Inc." },
        { key: "title", label: "Title", icon: "badge-account", placeholder: "Sales Manager" },
        { key: "email", label: "Email", icon: "email", placeholder: "john@acme.com", keyboard: "email-address" },
        { key: "phone", label: "Phone", icon: "phone", placeholder: "+1 (555) 000-0000", keyboard: "phone-pad" },
        { key: "mobilePhone", label: "Mobile Phone", icon: "cellphone", placeholder: "+1 (555) 000-0000", keyboard: "phone-pad" },
    ];

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <View style={s.headerRow}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <MaterialCommunityIcons name="close" size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={s.headerTitle}>{editMode ? "Edit Lead" : "New Lead"}</Text>
                <TouchableOpacity style={s.saveBtn} onPress={handleSubmit} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" size="small" /> :
                        <Text style={s.saveBtnText}>Save</Text>}
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.scrollContent}>
                {textFields.map(f => (
                    <View key={f.key} style={s.fieldGroup}>
                        <Text style={s.label}>{f.label}</Text>
                        <View style={s.inputRow}>
                            <MaterialCommunityIcons name={f.icon} size={16} color="#6366f1" />
                            <TextInput
                                style={s.input}
                                placeholder={f.placeholder}
                                placeholderTextColor="#475569"
                                value={form[f.key]}
                                onChangeText={v => update(f.key, v)}
                                keyboardType={f.keyboard || "default"}
                                autoCapitalize={f.keyboard ? "none" : "sentences"}
                            />
                        </View>
                    </View>
                ))}

                <Picker label="Status *" value={form.status} options={STATUS_OPTIONS} onSelect={v => update("status", v)} icon="progress-check" />
                <Picker label="Lead Source" value={form.leadSource} options={SOURCE_OPTIONS} onSelect={v => update("leadSource", v)} icon="source-branch" />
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
    inputRow: {
        flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.03)",
        borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13,
    },
    input: { flex: 1, color: "#fff", fontSize: 15, marginLeft: 12 },
    pickerDropdown: {
        backgroundColor: "rgba(15,18,28,0.98)", borderRadius: 14, borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)", marginTop: 6, overflow: "hidden",
    },
    pickerItem: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.04)" },
    pickerItemActive: { backgroundColor: "rgba(99,102,241,0.1)" },
    pickerItemText: { color: "#94a3b8", fontSize: 14 },
    pickerItemTextActive: { color: "#818cf8", fontWeight: "600" },
});

export default LeadFormScreen;
