import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { DefaultTheme } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import LoadingState from "../components/LoadingState";
import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";
import { API_BASE_URL } from "../config/constants";

const NavTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: "#0B0F19",
    },
};

const RootNavigator = () => {
    const { user, loading } = useAuth();

    // Wake up Render backend on app launch (same as web HomePage)
    useEffect(() => {
        const pingBackend = async () => {
            try {
                const baseUrl = API_BASE_URL.replace(/\/api$/, "");
                await fetch(baseUrl);
            } catch (e) {
                console.log("Backend wake-up ping failed (expected on cold start):", e.message);
            }
        };
        pingBackend();
    }, []);

    if (loading) {
        return <LoadingState message="Connecting to ForceLink..." />;
    }

    return (
        <NavigationContainer theme={NavTheme}>
            <StatusBar style="light" />
            {user ? <AppNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};

export default RootNavigator;
