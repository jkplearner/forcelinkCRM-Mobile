import React from "react";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { COLORS } from "../config/constants";

const LoadingState = ({ message = "Loading..." }) => (
    <View style={styles.container}>
        <View style={styles.spinnerWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
        <Text style={styles.message}>{message}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        backgroundColor: "#0B0F19",
    },
    spinnerWrap: {
        backgroundColor: "rgba(99,102,241,0.08)",
        padding: 20,
        borderRadius: 20,
        marginBottom: 16,
    },
    message: {
        marginTop: 4,
        color: "#94a3b8",
        fontWeight: "500",
        fontSize: 15,
    },
});

export default LoadingState;
