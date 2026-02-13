import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

// Configure how notifications are shown when app is in foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

/**
 * Request push notification permissions and create Android channel.
 * Call once on app mount.
 */
export async function initNotifications() {
    // Android requires a notification channel
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("forcelink-default", {
            name: "ForceLink CRM",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#6366f1",
            sound: "default",
        });
        await Notifications.setNotificationChannelAsync("forcelink-reminders", {
            name: "Task Reminders",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 400, 200, 400],
            lightColor: "#f59e0b",
            sound: "default",
        });
    }

    // Request permissions (needed for iOS and Android 13+)
    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== "granted") {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== "granted") {
            console.log("Push notification permission not granted");
            return false;
        }
        return true;
    } else {
        // Emulator — notifications may not work fully
        console.log("Push notifications require a physical device");
        return false;
    }
}

/**
 * Fire an immediate local push notification.
 * Used for CRUD actions (create/update/delete).
 */
export async function sendLocalPush(title, body, data = {}) {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                data,
                sound: "default",
                ...(Platform.OS === "android" && { channelId: "forcelink-default" }),
            },
            trigger: null, // Fire immediately
        });
    } catch (e) {
        console.warn("Failed to send local push:", e.message);
    }
}

/**
 * Schedule a local notification for task due reminder.
 * Fires at `dueDate - 24h`. If that time is in the past, fires immediately.
 * @param {string} taskId - unique identifier for cancellation
 * @param {string} subject - task subject text
 * @param {string} dueDateStr - ISO date string
 */
export async function scheduleTaskReminder(taskId, subject, dueDateStr) {
    try {
        // Cancel any existing reminder for this task first
        await cancelTaskReminder(taskId);

        const dueTime = new Date(dueDateStr).getTime();
        const reminderTime = dueTime - 24 * 60 * 60 * 1000; // 24h before
        const now = Date.now();

        if (dueTime <= now) {
            // Already past due — send overdue notification now
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "⚠️ Task Overdue",
                    body: `"${subject}" is past its due date!`,
                    data: { taskId, type: "task_overdue" },
                    sound: "default",
                    ...(Platform.OS === "android" && { channelId: "forcelink-reminders" }),
                },
                trigger: null,
                identifier: `task_overdue_${taskId}`,
            });
            return;
        }

        if (reminderTime <= now) {
            // Less than 24h to due — fire reminder immediately
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "⏰ Task Due Soon",
                    body: `"${subject}" is due within 24 hours.`,
                    data: { taskId, type: "task_due_soon" },
                    sound: "default",
                    ...(Platform.OS === "android" && { channelId: "forcelink-reminders" }),
                },
                trigger: null,
                identifier: `task_reminder_${taskId}`,
            });
            return;
        }

        // Schedule for 24h before due
        const secondsUntilReminder = Math.max(1, Math.floor((reminderTime - now) / 1000));
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "⏰ Task Due Soon",
                body: `"${subject}" is due tomorrow.`,
                data: { taskId, type: "task_due_soon" },
                sound: "default",
                ...(Platform.OS === "android" && { channelId: "forcelink-reminders" }),
            },
            trigger: { seconds: secondsUntilReminder, type: "timeInterval" },
            identifier: `task_reminder_${taskId}`,
        });
    } catch (e) {
        console.warn("Failed to schedule task reminder:", e.message);
    }
}

/**
 * Cancel a previously scheduled task reminder.
 */
export async function cancelTaskReminder(taskId) {
    try {
        await Notifications.cancelScheduledNotificationAsync(`task_reminder_${taskId}`);
        await Notifications.cancelScheduledNotificationAsync(`task_overdue_${taskId}`);
    } catch (_) {
        // Notification may not exist, that's fine
    }
}
