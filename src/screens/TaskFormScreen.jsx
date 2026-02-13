import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

// Must match backend validationHelper.js picklists for Task
const STATUS_OPTIONS = ["Not Started", "In Progress", "Completed", "Waiting on someone else", "Deferred"];
const PRIORITY_OPTIONS = ["High", "Normal", "Low"];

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

const TaskFormScreen = ({ route, navigation }) => {
    const editMode = route.params?.editMode;
    const existing = route.params?.item;
    const { addNotification } = useNotifications();

    const [form, setForm] = useState({
        subject: existing?.subject || "",
        status: existing?.status || "Not Started",
        priority: existing?.priority || "Normal",
        dueDate: existing?.dueDate ? existing.dueDate.split("T")[0] : "",
    });
    const [loading, setLoading] = useState(false);

    const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async () => {
        if (!form.subject) { Alert.alert("Required", "Subject is required."); return; }
        setLoading(true);
        try {
            if (editMode && existing?._id) {
                // Backend uses PATCH not PUT for tasks
                await api.patch(`/tasks/${existing._id}`, form);
                addNotification({ type: "crud", title: "Task Updated", message: `"${form.subject}" updated.` });
            } else {
                await api.post("/tasks", form);
                addNotification({ type: "crud", title: "Task Created", message: `"${form.subject}" created.` });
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
                <Text style={s.headerTitle}>{editMode ? "Edit Task" : "New Task"}</Text>
                <TouchableOpacity style={s.saveBtn} onPress={handleSubmit} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.saveBtnText}>Save</Text>}
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={s.scrollContent}>
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Subject *</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="clipboard-text" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="Follow up with client" placeholderTextColor="#475569"
                            value={form.subject} onChangeText={v => update("subject", v)} />
                    </View>
                </View>
                <Picker label="Status" value={form.status} options={STATUS_OPTIONS} onSelect={v => update("status", v)} icon="progress-check" />
                <Picker label="Priority" value={form.priority} options={PRIORITY_OPTIONS} onSelect={v => update("priority", v)} icon="flag" />
                <View style={s.fieldGroup}>
                    <Text style={s.label}>Due Date (YYYY-MM-DD)</Text>
                    <View style={s.inputRow}>
                        <MaterialCommunityIcons name="calendar" size={16} color="#6366f1" />
                        <TextInput style={s.input} placeholder="2026-03-01" placeholderTextColor="#475569"
                            value={form.dueDate} onChangeText={v => update("dueDate", v)} />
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

export default TaskFormScreen;
