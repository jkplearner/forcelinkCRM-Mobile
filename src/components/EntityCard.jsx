import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../config/constants";

const EntityCard = ({ title, subtitle, status, onPress, icon = "office-building" }) => (
    <TouchableOpacity
        onPress={onPress}
        style={styles.card}
        activeOpacity={0.7}
    >
        <View style={styles.row}>
            <View style={styles.iconWrap}>
                <MaterialCommunityIcons name={icon} size={24} color={COLORS.primary} />
            </View>
            <View style={styles.textWrap}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
            </View>
            {status && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{status}</Text>
                </View>
            )}
            <MaterialCommunityIcons name="chevron-right" size={18} color="#475569" style={{ marginLeft: 8 }} />
        </View>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: "rgba(255,255,255,0.03)",
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.06)",
        marginBottom: 10,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconWrap: {
        backgroundColor: "rgba(99,102,241,0.1)",
        padding: 10,
        borderRadius: 12,
        marginRight: 14,
        borderWidth: 1,
        borderColor: "rgba(99,102,241,0.1)",
    },
    textWrap: {
        flex: 1,
    },
    title: {
        color: "#ffffff",
        fontWeight: "700",
        fontSize: 16,
        lineHeight: 22,
    },
    subtitle: {
        color: "#94a3b8",
        fontSize: 13,
        marginTop: 2,
    },
    badge: {
        backgroundColor: "rgba(99,102,241,0.15)",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "rgba(99,102,241,0.15)",
    },
    badgeText: {
        color: "#a5b4fc",
        fontSize: 10,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
});

export default EntityCard;
