import React, { createContext, useState, useEffect, useContext } from "react";
import * as SecureStore from "expo-secure-store";
import { STORAGE_KEYS } from "../config/constants";
import api from "../services/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAuthState = async () => {
            try {
                const storedToken = await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN);
                const storedUser = await SecureStore.getItemAsync(STORAGE_KEYS.USER);

                if (storedToken && storedUser) {
                    setToken(storedToken);
                    setUser(JSON.parse(storedUser));
                }
            } catch (error) {
                console.error("Failed to load auth state", error);
            } finally {
                setLoading(false);
            }
        };

        loadAuthState();
    }, []);

    const login = async (credentials) => {
        try {
            const response = await api.post("/auth/login", credentials);
            const { token: t, user: u } = response.data;

            await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN, t);
            await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(u));

            setToken(t);
            setUser(u);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.response?.data?.message || "Login failed"
            };
        }
    };

    const signup = async ({ name, email, password }) => {
        try {
            const response = await api.post("/auth/signup", { name, email, password });
            const { token: t, user: u } = response.data;

            await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN, t);
            await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(u));

            setToken(t);
            setUser(u);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.response?.data?.message || "Signup failed. Try again."
            };
        }
    };

    const logout = async () => {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN);
        await SecureStore.deleteItemAsync(STORAGE_KEYS.USER);
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
