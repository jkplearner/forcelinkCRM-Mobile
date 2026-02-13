import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const EmptyState = ({
    icon = "database-off-outline",
    title = "No Data Found",
    message = "There's nothing to show here right now."
}) => (
    <View style={styles.container}>
        <View style={styles.iconWrap}>
            <MaterialCommunityIcons name={icon} size={56} color="#334155" />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 40,
        backgroundColor: "#0B0F19",
    },
    iconWrap: {
        backgroundColor: "rgba(255,255,255,0.03)",
        padding: 20,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        color: "#e2e8f0",
        marginBottom: 8,
    },
    message: {
        fontSize: 14,
        color: "#64748b",
        textAlign: "center",
        lineHeight: 22,
    },
});

export default EmptyState;
