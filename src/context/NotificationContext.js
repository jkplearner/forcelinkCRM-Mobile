import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sendLocalPush, scheduleTaskReminder } from "../services/pushNotifications";

const NotificationContext = createContext();
const STORAGE_KEY = "forcelink_notifications";

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const sentReminders = useRef(new Set());

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) setNotifications(JSON.parse(stored));
        } catch (e) {
            console.error("Failed to load notifications", e);
        }
    };

    const saveNotifications = async (list) => {
        setNotifications(list);
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.error("Failed to save notifications", e);
        }
    };

    const addNotification = useCallback(({ type, title, message }) => {
        const newNote = {
            id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
            type,
            title,
            message,
            timestamp: Date.now(),
            read: false,
        };
        setNotifications(prev => {
            const updated = [newNote, ...prev].slice(0, 50); // keep max 50
            AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => { });
            return updated;
        });

        // Also fire a native push notification (works even when app is backgrounded)
        sendLocalPush(title, message, { type }).catch(() => { });
    }, []);

    const markAllRead = useCallback(async () => {
        const updated = notifications.map(n => ({ ...n, read: true }));
        await saveNotifications(updated);
    }, [notifications]);

    const clearAll = useCallback(async () => {
        await saveNotifications([]);
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    const checkTaskReminders = useCallback((tasks) => {
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;

        tasks.forEach(task => {
            const dateStr = task.dueDate || task.DueDate;
            const subject = task.subject || task.Subject || "Task";
            const taskId = task._id || task.Id;

            if (!dateStr || !taskId) return;

            const dueTime = new Date(dateStr).getTime();
            const diff = dueTime - now;

            const dueKey = `${taskId}_due_soon`;
            const overdueKey = `${taskId}_overdue`;

            if (diff > 0 && diff < oneDay) {
                if (!sentReminders.current.has(dueKey)) {
                    addNotification({
                        type: "task_due_soon",
                        title: "Task Due Soon",
                        message: `"${subject}" is due within 24 hours.`
                    });
                    // Schedule a native push reminder for this task
                    scheduleTaskReminder(taskId, subject, dateStr).catch(() => { });
                    sentReminders.current.add(dueKey);
                }
            } else if (diff < 0) {
                if (!sentReminders.current.has(overdueKey)) {
                    addNotification({
                        type: "task_overdue",
                        title: "Task Overdue",
                        message: `"${subject}" is overdue!`
                    });
                    sentReminders.current.add(overdueKey);
                }
            } else if (diff > oneDay) {
                // Task is more than 24h away — schedule a future reminder
                const schedKey = `${taskId}_scheduled`;
                if (!sentReminders.current.has(schedKey)) {
                    scheduleTaskReminder(taskId, subject, dateStr).catch(() => { });
                    sentReminders.current.add(schedKey);
                }
            }
        });
    }, [addNotification]);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                addNotification,
                markAllRead,
                clearAll,
                checkTaskReminders,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};
