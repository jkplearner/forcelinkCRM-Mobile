import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useNotifications } from "../context/NotificationContext";

const TasksScreen = ({ navigation }) => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { checkTaskReminders } = useNotifications();

    const fetchTasks = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const res = await api.get("/tasks");
            const data = Array.isArray(res.data?.data) ? res.data.data : [];
            setTasks(data);
            checkTaskReminders(data);
        } catch (e) { console.error("Failed to load tasks", e); }
        finally { setLoading(false); setRefreshing(false); }
    }, [checkTaskReminders]);

    useEffect(() => {
        const unsubscribe = navigation.addListener("focus", () => fetchTasks());
        return unsubscribe;
    }, [navigation, fetchTasks]);

    const getPriorityColor = (p) => {
        const pLow = (p || "").toLowerCase();
        if (pLow === "high") return "#ef4444";
        if (pLow === "normal") return "#f59e0b";
        return "#6366f1";
    };

    const renderItem = ({ item }) => {
        const isDone = (item.status || "").toLowerCase().includes("completed");
        return (
            <TouchableOpacity style={s.card} activeOpacity={0.7}
                onPress={() => navigation.navigate("TaskDetail", { item })}>
                <View style={[s.avatar, { backgroundColor: isDone ? "#10b981" : "#6366f1" }]}>
                    <MaterialCommunityIcons name={isDone ? "check-circle" : "clipboard-check"} size={20} color="#fff" />
                </View>
                <View style={s.cardContent}>
                    <Text style={[s.cardTitle, isDone && s.cardTitleDone]}>{item.subject || "—"}</Text>
                    <Text style={s.cardSub}>
                        {item.dueDate ? `Due ${new Date(item.dueDate).toLocaleDateString()}` : "No due date"}
                    </Text>
                </View>
                {item.priority && (
                    <View style={[s.badge, { borderColor: getPriorityColor(item.priority) + "33", backgroundColor: getPriorityColor(item.priority) + "15" }]}>
                        <Text style={[s.badgeText, { color: getPriorityColor(item.priority) }]}>{item.priority}</Text>
                    </View>
                )}
                <MaterialCommunityIcons name="chevron-right" size={20} color="#475569" />
            </TouchableOpacity>
        );
    };

    if (loading) return <View style={s.center}><ActivityIndicator color="#6366f1" size="large" /></View>;

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <View style={s.header}>
                <Text style={s.headerTitle}>Tasks</Text>
                <Text style={s.headerCount}>{tasks.length} records</Text>
            </View>
            <FlatList data={tasks} renderItem={renderItem}
                keyExtractor={(item, i) => item._id || String(i)}
                contentContainerStyle={s.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchTasks(true); }} tintColor="#6366f1" />}
                ListEmptyComponent={<Text style={s.emptyText}>No tasks found</Text>} />
            <TouchableOpacity style={s.fab} activeOpacity={0.85} onPress={() => navigation.navigate("TaskForm")}>
                <MaterialCommunityIcons name="plus" size={26} color="#fff" />
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0B0F19" },
    center: { flex: 1, backgroundColor: "#0B0F19", alignItems: "center", justifyContent: "center" },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
    headerTitle: { fontSize: 26, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
    headerCount: { color: "#64748b", fontSize: 13, marginTop: 4 },
    list: { paddingHorizontal: 16, paddingBottom: 100 },
    card: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.03)", borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
    avatar: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    cardContent: { flex: 1, marginLeft: 14 },
    cardTitle: { color: "#e2e8f0", fontSize: 15, fontWeight: "600" },
    cardTitleDone: { textDecorationLine: "line-through", color: "#64748b" },
    cardSub: { color: "#64748b", fontSize: 12, marginTop: 2 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, marginRight: 8 },
    badgeText: { fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
    emptyText: { color: "#475569", textAlign: "center", marginTop: 40, fontSize: 15 },
    fab: { position: "absolute", bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: "#6366f1", alignItems: "center", justifyContent: "center", shadowColor: "#6366f1", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8 },
});

export default TasksScreen;
