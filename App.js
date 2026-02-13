import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { NotificationProvider } from "./src/context/NotificationContext";
import RootNavigator from "./src/navigation/RootNavigator";
import { initNotifications } from "./src/services/pushNotifications";

export default function App() {
    useEffect(() => {
        // Initialize push notification permissions and channels on first mount
        initNotifications().catch(e => console.warn("Notification init failed:", e));
    }, []);

    return (
        <SafeAreaProvider>
            <AuthProvider>
                <NotificationProvider>
                    <RootNavigator />
                    <StatusBar style="light" />
                </NotificationProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}
