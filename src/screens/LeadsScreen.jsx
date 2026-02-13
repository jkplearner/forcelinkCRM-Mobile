import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";

const LeadsScreen = ({ navigation }) => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchLeads = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const res = await api.get("/leads");
            const data = Array.isArray(res.data?.data) ? res.data.data : [];
            setLeads(data);
        } catch (e) { console.error("Failed to load leads", e); }
        finally { setLoading(false); setRefreshing(false); }
    }, []);

    useEffect(() => {
        const unsubscribe = navigation.addListener("focus", () => fetchLeads());
        return unsubscribe;
    }, [navigation, fetchLeads]);

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={s.card}
            activeOpacity={0.7}
            onPress={() => navigation.navigate("LeadDetail", { item })}
        >
            <View style={s.avatar}>
                <Text style={s.avatarText}>{(item.FirstName?.[0] || "")}{(item.LastName?.[0] || "")}</Text>
            </View>
            <View style={s.cardContent}>
                <Text style={s.cardTitle}>{`${item.FirstName || ""} ${item.LastName || ""}`.trim() || "—"}</Text>
                <Text style={s.cardSub}>{item.Company || "No Company"}</Text>
            </View>
            {item.Status && (
                <View style={s.badge}><Text style={s.badgeText}>{item.Status}</Text></View>
            )}
            <MaterialCommunityIcons name="chevron-right" size={20} color="#475569" />
        </TouchableOpacity>
    );

    if (loading) return (
        <View style={s.center}><ActivityIndicator color="#6366f1" size="large" /></View>
    );

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <View style={s.header}>
                <Text style={s.headerTitle}>Leads</Text>
                <Text style={s.headerCount}>{leads.length} records</Text>
            </View>
            <FlatList
                data={leads}
                renderItem={renderItem}
                keyExtractor={(item, i) => item.Id || item._id || String(i)}
                contentContainerStyle={s.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLeads(true); }} tintColor="#6366f1" />}
                ListEmptyComponent={<Text style={s.emptyText}>No leads found</Text>}
            />
            <TouchableOpacity style={s.fab} activeOpacity={0.85} onPress={() => navigation.navigate("LeadForm")}>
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
    card: {
        flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.03)",
        borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)",
    },
    avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#4f46e5", alignItems: "center", justifyContent: "center" },
    avatarText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    cardContent: { flex: 1, marginLeft: 14 },
    cardTitle: { color: "#e2e8f0", fontSize: 15, fontWeight: "600" },
    cardSub: { color: "#64748b", fontSize: 12, marginTop: 2 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: "rgba(99,102,241,0.1)", marginRight: 8 },
    badgeText: { color: "#818cf8", fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
    emptyText: { color: "#475569", textAlign: "center", marginTop: 40, fontSize: 15 },
    fab: {
        position: "absolute", bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28,
        backgroundColor: "#4f46e5", alignItems: "center", justifyContent: "center",
        shadowColor: "#6366f1", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
    },
});

export default LeadsScreen;
