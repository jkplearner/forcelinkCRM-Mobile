import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const KPICard = ({ title, value, icon, color = "#6366f1" }) => (
    <View style={styles.card}>
        <View style={[styles.iconWrap, { backgroundColor: color + "15" }]}>
            <MaterialCommunityIcons name={icon} size={26} color={color} />
        </View>
        <View style={styles.textWrap}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.value}>{value}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#0F1218",
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.1)",
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    iconWrap: {
        padding: 14,
        borderRadius: 16,
        marginRight: 16,
    },
    textWrap: {
        flex: 1,
    },
    title: {
        fontSize: 11,
        fontWeight: "600",
        color: "#94a3b8",
        textTransform: "uppercase",
        letterSpacing: 1.5,
        marginBottom: 4,
    },
    value: {
        fontSize: 26,
        fontWeight: "800",
        color: "#ffffff",
        letterSpacing: -0.5,
    },
});

export default KPICard;
