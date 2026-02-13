import Constants from "expo-constants";

const ENV_API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_API_BASE_URL
    || process.env.EXPO_PUBLIC_API_BASE_URL
    || "https://salesforce-mern-backend.onrender.com/api";

export const API_BASE_URL = ENV_API_URL;

export const COLORS = {
    primary: "#6366f1",
    primaryDark: "#4f46e5",
    background: "#0B0F19",
    surface: "#0F1218",
    surfaceLight: "#1F2937",
    success: "#10b981",
    error: "#ef4444",
    warning: "#f59e0b",
    text: {
        primary: "#F9FAFB",
        secondary: "#94a3b8",
        muted: "#64748b",
        light: "#ffffff"
    },
    border: "rgba(255, 255, 255, 0.1)",
};

export const STORAGE_KEYS = {
    TOKEN: "auth_token",
    USER: "user_data"
};
