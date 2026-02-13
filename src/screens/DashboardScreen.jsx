import React, { useEffect, useState, useCallback } from "react";
import {
    View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl,
    StyleSheet, Dimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = (SCREEN_W - 48) / 2; // 2-column grid

// ─── Pure RN Bar Chart ───────────────────────────────────
const BarChart = ({ data, labelKey, valueKey, color, maxBars = 6 }) => {
    if (!data || data.length === 0) return <Text style={cs.emptyChart}>No data</Text>;
    const sliced = data.slice(0, maxBars);
    const maxVal = Math.max(...sliced.map(d => d[valueKey] || 0), 1);
    return (
        <View style={cs.barContainer}>
            {sliced.map((d, i) => {
                const pct = ((d[valueKey] || 0) / maxVal) * 100;
                return (
                    <View key={i} style={cs.barRow}>
                        <Text style={cs.barLabel} numberOfLines={1}>{d[labelKey]}</Text>
                        <View style={cs.barTrack}>
                            <View style={[cs.barFill, { width: `${Math.max(pct, 4)}%`, backgroundColor: color }]} />
                        </View>
                        <Text style={cs.barValue}>{d[valueKey]}</Text>
                    </View>
                );
            })}
        </View>
    );
};

const cs = StyleSheet.create({
    emptyChart: { color: "#475569", textAlign: "center", paddingVertical: 16, fontSize: 13 },
    barContainer: { gap: 10, marginTop: 8 },
    barRow: { flexDirection: "row", alignItems: "center" },
    barLabel: { color: "#94a3b8", fontSize: 11, width: 80, marginRight: 8, fontWeight: "500" },
    barTrack: { flex: 1, height: 22, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 6, overflow: "hidden" },
    barFill: { height: 22, borderRadius: 6 },
    barValue: { color: "#e2e8f0", fontSize: 12, fontWeight: "700", width: 36, textAlign: "right", marginLeft: 8 },
});

// ─── Dashboard Screen ────────────────────────────────────
const DashboardScreen = () => {
    const { user, logout } = useAuth();
    const { unreadCount, notifications, markAllRead, clearAll } = useNotifications();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [analytics, setAnalytics] = useState(null);
    const [showNotifs, setShowNotifs] = useState(false);

    const loadData = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const [leadsRes, acctRes, oppsRes, tasksRes] = await Promise.all([
                api.get("/leads"), api.get("/accounts"),
                api.get("/opportunities"), api.get("/tasks"),
            ]);
            const leads = Array.isArray(leadsRes.data?.data) ? leadsRes.data.data : [];
            const accounts = Array.isArray(acctRes.data?.data) ? acctRes.data.data : [];
            const opps = Array.isArray(oppsRes.data?.data) ? oppsRes.data.data : [];
            const tasks = Array.isArray(tasksRes.data?.data) ? tasksRes.data.data : [];

            // ── Analytics computation ──
            const statusCounts = { Open: 0, Working: 0, Closed: 0, Converted: 0 };
            leads.forEach(l => {
                const s = (l.Status || "").toLowerCase();
                if (s.includes("converted")) statusCounts.Converted++;
                else if (s.includes("working")) statusCounts.Working++;
                else if (s.includes("closed")) statusCounts.Closed++;
                else statusCounts.Open++;
            });
            const leadStatusData = Object.entries(statusCounts)
                .filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }));

            const industryCounts = {};
            accounts.forEach(a => {
                const ind = a.Industry || "Other";
                industryCounts[ind] = (industryCounts[ind] || 0) + 1;
            });
            const accountsByIndustry = Object.entries(industryCounts).map(([name, value]) => ({ name, value }));

            const stageCounts = {};
            let totalPipeline = 0;
            opps.forEach(o => {
                const stage = o.StageName || "Unknown";
                stageCounts[stage] = (stageCounts[stage] || 0) + 1;
                totalPipeline += Number(o.Amount || 0);
            });
            const pipelineByStage = Object.entries(stageCounts).map(([stage, count]) => ({ stage, count }));

            const pendingTasks = tasks.filter(t => {
                const s = (t.status || "").toLowerCase();
                return !(s.includes("completed") || s.includes("deferred"));
            }).length;

            setAnalytics({
                totalLeads: leads.length, totalAccounts: accounts.length,
                totalOpps: opps.length, totalPipeline,
                pendingTasks, totalTasks: tasks.length,
                leadStatusData, accountsByIndustry, pipelineByStage,
            });
        } catch (e) { console.error("Dashboard load failed", e); }
        finally { setLoading(false); setRefreshing(false); }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    if (loading) return (
        <View style={s.center}><ActivityIndicator color="#6366f1" size="large" /></View>
    );

    const a = analytics;

    return (
        <SafeAreaView style={s.container} edges={["top"]}>
            <ScrollView
                contentContainerStyle={s.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(true); }} tintColor="#6366f1" />}
            >
                {/* Header with Bell + Logout */}
                <View style={s.header}>
                    <View style={{ flex: 1 }}>
                        <Text style={s.greeting}>Welcome back</Text>
                        <Text style={s.userName}>{user?.name || "User"}</Text>
                    </View>
                    <TouchableOpacity style={s.headerBtn} onPress={() => setShowNotifs(!showNotifs)}>
                        <MaterialCommunityIcons name="bell-outline" size={20} color="#e2e8f0" />
                        {unreadCount > 0 && (
                            <View style={s.badge}>
                                <Text style={s.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.headerBtn, { marginLeft: 8 }]} onPress={logout}>
                        <MaterialCommunityIcons name="logout" size={20} color="#f87171" />
                    </TouchableOpacity>
                </View>

                {/* Notification Dropdown */}
                {showNotifs && (
                    <View style={s.notifPanel}>
                        <View style={s.notifHeader}>
                            <Text style={s.notifTitle}>Notifications</Text>
                            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                                <TouchableOpacity onPress={markAllRead}><Text style={s.notifAction}>Mark read</Text></TouchableOpacity>
                                <TouchableOpacity onPress={clearAll}><Text style={[s.notifAction, { color: "#f87171" }]}>Clear</Text></TouchableOpacity>
                                <TouchableOpacity onPress={() => setShowNotifs(false)}>
                                    <MaterialCommunityIcons name="close" size={18} color="#94a3b8" />
                                </TouchableOpacity>
                            </View>
                        </View>
                        {notifications.length === 0 ? (
                            <Text style={s.notifEmpty}>No notifications</Text>
                        ) : (
                            notifications.slice(0, 10).map(n => (
                                <View key={n.id} style={[s.notifItem, !n.read && s.notifUnread]}>
                                    <MaterialCommunityIcons
                                        name={n.type === "task_overdue" ? "alert-circle" : n.type === "task_due_soon" ? "clock-alert" : "check-circle"}
                                        size={16}
                                        color={n.type === "task_overdue" ? "#ef4444" : n.type === "task_due_soon" ? "#f59e0b" : "#10b981"}
                                    />
                                    <View style={{ marginLeft: 10, flex: 1 }}>
                                        <Text style={s.notifItemTitle}>{n.title}</Text>
                                        <Text style={s.notifItemMsg}>{n.message}</Text>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                )}

                {/* KPI Cards — 2 column grid */}
                <View style={s.kpiGrid}>
                    <KPICard label="Leads" value={a?.totalLeads} icon="account-multiple" color="#6366f1" />
                    <KPICard label="Accounts" value={a?.totalAccounts} icon="office-building" color="#8b5cf6" />
                    <KPICard label="Opportunities" value={a?.totalOpps} icon="briefcase-check" color="#f59e0b" />
                    <KPICard label="Pipeline" value={a?.totalPipeline ? `$${(a.totalPipeline / 1000).toFixed(0)}k` : "$0"} icon="chart-line" color="#10b981" />
                    <KPICard label="Pending Tasks" value={a?.pendingTasks} icon="clipboard-alert" color="#ef4444" />
                    <KPICard label="Total Tasks" value={a?.totalTasks} icon="clipboard-check" color="#6366f1" />
                </View>

                {/* Charts */}
                <ChartSection title="Lead Status" icon="account-multiple">
                    <BarChart data={a?.leadStatusData} labelKey="name" valueKey="value" color="#6366f1" />
                </ChartSection>
                <ChartSection title="Accounts by Industry" icon="office-building">
                    <BarChart data={a?.accountsByIndustry} labelKey="name" valueKey="value" color="#8b5cf6" />
                </ChartSection>
                <ChartSection title="Pipeline by Stage" icon="briefcase-check">
                    <BarChart data={a?.pipelineByStage} labelKey="stage" valueKey="count" color="#f59e0b" />
                </ChartSection>

                <View style={{ height: 32 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

// ─── Sub-components ──────────────────────────────────────
const KPICard = ({ label, value, icon, color }) => (
    <View style={[s.kpiCard, { width: CARD_W }]}>
        <View style={[s.kpiIconWrap, { backgroundColor: color + "15" }]}>
            <MaterialCommunityIcons name={icon} size={20} color={color} />
        </View>
        <Text style={s.kpiValue}>{value ?? 0}</Text>
        <Text style={s.kpiLabel}>{label}</Text>
    </View>
);

const ChartSection = ({ title, icon, children }) => (
    <View style={s.chartCard}>
        <View style={s.chartHeader}>
            <MaterialCommunityIcons name={icon} size={16} color="#818cf8" />
            <Text style={s.chartTitle}>{title}</Text>
        </View>
        {children}
    </View>
);

// ─── Styles ──────────────────────────────────────────────
const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0B0F19" },
    center: { flex: 1, backgroundColor: "#0B0F19", alignItems: "center", justifyContent: "center" },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 100 },

    header: {
        flexDirection: "row", alignItems: "center",
        paddingTop: 12, paddingBottom: 20,
    },
    greeting: { color: "#64748b", fontSize: 14 },
    userName: { color: "#fff", fontSize: 24, fontWeight: "800", letterSpacing: -0.5, marginTop: 2 },
    headerBtn: {
        width: 40, height: 40, borderRadius: 14,
        backgroundColor: "rgba(255,255,255,0.06)",
        alignItems: "center", justifyContent: "center",
        borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
    },
    badge: {
        position: "absolute", top: -4, right: -4,
        backgroundColor: "#ef4444", borderRadius: 10,
        minWidth: 18, height: 18, alignItems: "center", justifyContent: "center",
        paddingHorizontal: 4,
    },
    badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },

    notifPanel: {
        backgroundColor: "rgba(15,18,28,0.97)", borderRadius: 20,
        borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
        padding: 16, marginBottom: 16,
    },
    notifHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    notifTitle: { color: "#fff", fontWeight: "700", fontSize: 16 },
    notifAction: { color: "#818cf8", fontSize: 12, fontWeight: "600" },
    notifEmpty: { color: "#64748b", textAlign: "center", paddingVertical: 20 },
    notifItem: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.04)" },
    notifUnread: { backgroundColor: "rgba(99,102,241,0.05)", borderRadius: 10, paddingHorizontal: 8, marginHorizontal: -8 },
    notifItemTitle: { color: "#e2e8f0", fontSize: 13, fontWeight: "600" },
    notifItemMsg: { color: "#64748b", fontSize: 12, marginTop: 2 },

    kpiGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 20 },
    kpiCard: {
        backgroundColor: "rgba(255,255,255,0.03)",
        borderRadius: 18, padding: 16, marginBottom: 12,
        borderWidth: 1, borderColor: "rgba(255,255,255,0.06)",
    },
    kpiIconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 12 },
    kpiValue: { color: "#fff", fontSize: 22, fontWeight: "800" },
    kpiLabel: { color: "#64748b", fontSize: 11, fontWeight: "600", marginTop: 4, textTransform: "uppercase", letterSpacing: 0.3 },

    chartCard: {
        backgroundColor: "rgba(255,255,255,0.03)", borderRadius: 20,
        borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", padding: 18, marginBottom: 14,
    },
    chartHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
    chartTitle: { color: "#e2e8f0", fontSize: 14, fontWeight: "700" },
});

export default DashboardScreen;
