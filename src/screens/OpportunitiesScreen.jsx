import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";

const OpportunitiesScreen = ({ navigation }) => {
    const [opps, setOpps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchOpps = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const res = await api.get("/opportunities");
            const data = Array.isArray(res.data?.data) ? res.data.data : [];
            setOpps(data);
        } catch (e) { console.error("Failed to load opportunities", e); }
        finally { setLoading(false); setRefreshing(false); }
    }, []);

    useEffect(() => {
        const unsubscribe = navigation.addListener("focus", () => fetchOpps());
        return unsubscribe;
    }, [navigation, fetchOpps]);

    const renderItem = ({ item }) => (
        <TouchableOpacity style={s.card} activeOpacity={0.7}
            onPress={() => navigation.navigate("OpportunityDetail", { item })}>
            <View style={[s.avatar, { backgroundColor: "#f59e0b" }]}>
                <MaterialCommunityIcons name="briefcase-check" size={20} color="#fff" />
            </View>
            <View style={s.cardContent}>
                <Text style={s.cardTitle}>{item.Name || "—"}</Text>
                <Text style={s.cardSub}>{item.StageName || "No Stage"}</Text>
            </View>
            {item.Amount != null && (
                <Text style={s.amountText}>${Number(item.Amount).toLocaleString()}</Text>
            )}
            <MaterialCommunityIcons name="chevron-right" size={20} color="#475569" />
        </TouchableOpacity>
    );

    if (loading) return <View style={s.center}><ActivityIndicator color="#6366f1" size="large" /></View>;

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <View style={s.header}>
                <Text style={s.headerTitle}>Opportunities</Text>
                <Text style={s.headerCount}>{opps.length} records</Text>
            </View>
            <FlatList data={opps} renderItem={renderItem}
                keyExtractor={(item, i) => item.Id || item._id || String(i)}
                contentContainerStyle={s.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOpps(true); }} tintColor="#6366f1" />}
                ListEmptyComponent={<Text style={s.emptyText}>No opportunities found</Text>} />
            <TouchableOpacity style={s.fab} activeOpacity={0.85} onPress={() => navigation.navigate("OpportunityForm")}>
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
    cardSub: { color: "#64748b", fontSize: 12, marginTop: 2 },
    amountText: { color: "#10b981", fontSize: 13, fontWeight: "700", marginRight: 8 },
    emptyText: { color: "#475569", textAlign: "center", marginTop: 40, fontSize: 15 },
    fab: { position: "absolute", bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: "#f59e0b", alignItems: "center", justifyContent: "center", shadowColor: "#f59e0b", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8 },
});

export default OpportunitiesScreen;
