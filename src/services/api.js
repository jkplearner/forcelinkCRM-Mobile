import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL, STORAGE_KEYS } from "../config/constants";

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000, // 15s timeout to prevent hanging requests
    headers: {
        "Content-Type": "application/json"
    }
});

// ─── Rate Limiting / Debounce ───────────────────────────────────────
// Prevent duplicate rapid-fire mutation requests (POST/PATCH/DELETE)
const recentMutations = new Map(); // key → timestamp
const DEBOUNCE_MS = 800;

function getMutationKey(config) {
    if (!["post", "patch", "delete"].includes(config.method)) return null;
    return `${config.method}:${config.url}`;
}

// ─── Request Interceptor ────────────────────────────────────────────
api.interceptors.request.use(
    async (config) => {
        // Attach auth token
        try {
            const token = await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN);
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (_) {
            // SecureStore may fail in rare cases — continue without token
        }

        // Debounce duplicate mutations
        const mutKey = getMutationKey(config);
        if (mutKey) {
            const lastTime = recentMutations.get(mutKey);
            const now = Date.now();
            if (lastTime && now - lastTime < DEBOUNCE_MS) {
                // Reject duplicate rapid-fire request
                const err = new Error("Request throttled — please wait");
                err.isThrottled = true;
                return Promise.reject(err);
            }
            recentMutations.set(mutKey, now);

            // Clean old entries to prevent memory buildup
            if (recentMutations.size > 50) {
                const cutoff = now - DEBOUNCE_MS * 2;
                for (const [k, v] of recentMutations) {
                    if (v < cutoff) recentMutations.delete(k);
                }
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ─── Response Interceptor ───────────────────────────────────────────
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Handle throttled requests gracefully
        if (error.isThrottled) {
            return Promise.reject(error);
        }

        // Handle 401 — token expired
        if (error.response && error.response.status === 401) {
            try {
                await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN);
            } catch (_) { }
        }

        // Handle 429 — rate limited by server → retry with backoff
        if (error.response && error.response.status === 429) {
            const config = error.config;
            config.__retryCount = config.__retryCount || 0;

            if (config.__retryCount < 3) {
                config.__retryCount += 1;
                const delay = Math.pow(2, config.__retryCount) * 1000; // 2s, 4s, 8s
                await new Promise(resolve => setTimeout(resolve, delay));
                return api.request(config);
            }
        }

        // Handle network timeout
        if (error.code === "ECONNABORTED") {
            error.message = "Request timed out. Please check your connection.";
        }

        return Promise.reject(error);
    }
);

export default api;
