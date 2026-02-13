import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";

// List screens
import DashboardScreen from "../screens/DashboardScreen";
import LeadsScreen from "../screens/LeadsScreen";
import AccountsScreen from "../screens/AccountsScreen";
import OpportunitiesScreen from "../screens/OpportunitiesScreen";
import TasksScreen from "../screens/TasksScreen";
import NotesScreen from "../screens/NotesScreen";
import AIScreen from "../screens/AIScreen";

// Detail screens
import LeadDetailScreen from "../screens/LeadDetailScreen";
import AccountDetailScreen from "../screens/AccountDetailScreen";
import OpportunityDetailScreen from "../screens/OpportunityDetailScreen";
import TaskDetailScreen from "../screens/TaskDetailScreen";
import NoteDetailScreen from "../screens/NoteDetailScreen";

// Form screens
import LeadFormScreen from "../screens/LeadFormScreen";
import AccountFormScreen from "../screens/AccountFormScreen";
import OpportunityFormScreen from "../screens/OpportunityFormScreen";
import TaskFormScreen from "../screens/TaskFormScreen";
import NoteFormScreen from "../screens/NoteFormScreen";

const Tab = createBottomTabNavigator();

// ─── Stack wrappers ──────────────────────────────────────
const LeadsStack = createNativeStackNavigator();
const LeadsStackScreen = () => (
    <LeadsStack.Navigator screenOptions={{ headerShown: false }}>
        <LeadsStack.Screen name="LeadsList" component={LeadsScreen} />
        <LeadsStack.Screen name="LeadDetail" component={LeadDetailScreen} />
        <LeadsStack.Screen name="LeadForm" component={LeadFormScreen} />
    </LeadsStack.Navigator>
);

const AccountsStack = createNativeStackNavigator();
const AccountsStackScreen = () => (
    <AccountsStack.Navigator screenOptions={{ headerShown: false }}>
        <AccountsStack.Screen name="AccountsList" component={AccountsScreen} />
        <AccountsStack.Screen name="AccountDetail" component={AccountDetailScreen} />
        <AccountsStack.Screen name="AccountForm" component={AccountFormScreen} />
    </AccountsStack.Navigator>
);

const OppsStack = createNativeStackNavigator();
const OppsStackScreen = () => (
    <OppsStack.Navigator screenOptions={{ headerShown: false }}>
        <OppsStack.Screen name="OppsList" component={OpportunitiesScreen} />
        <OppsStack.Screen name="OpportunityDetail" component={OpportunityDetailScreen} />
        <OppsStack.Screen name="OpportunityForm" component={OpportunityFormScreen} />
    </OppsStack.Navigator>
);

const TasksStack = createNativeStackNavigator();
const TasksStackScreen = () => (
    <TasksStack.Navigator screenOptions={{ headerShown: false }}>
        <TasksStack.Screen name="TasksList" component={TasksScreen} />
        <TasksStack.Screen name="TaskDetail" component={TaskDetailScreen} />
        <TasksStack.Screen name="TaskForm" component={TaskFormScreen} />
    </TasksStack.Navigator>
);

const NotesStack = createNativeStackNavigator();
const NotesStackScreen = () => (
    <NotesStack.Navigator screenOptions={{ headerShown: false }}>
        <NotesStack.Screen name="NotesList" component={NotesScreen} />
        <NotesStack.Screen name="NoteDetail" component={NoteDetailScreen} />
        <NotesStack.Screen name="NoteForm" component={NoteFormScreen} />
    </NotesStack.Navigator>
);

// ─── Tab Navigator (NO floating overlays — bell+logout are inside DashboardScreen) ──
const TAB_CONFIG = [
    { name: "Home", label: "Home", icon: "view-dashboard", component: DashboardScreen },
    { name: "Leads", label: "Leads", icon: "account-multiple", component: LeadsStackScreen },
    { name: "Accounts", label: "Accts", icon: "office-building", component: AccountsStackScreen },
    { name: "Opps", label: "Opps", icon: "briefcase-check", component: OppsStackScreen },
    { name: "Tasks", label: "Tasks", icon: "clipboard-check", component: TasksStackScreen },
    { name: "Notes", label: "Notes", icon: "note-text", component: NotesStackScreen },
    { name: "AI", label: "AI", icon: "robot", component: AIScreen },
];

const AppNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: "rgba(11,15,25,0.95)",
                    borderTopWidth: 1,
                    borderTopColor: "rgba(255,255,255,0.06)",
                    height: 70,
                    paddingBottom: 10,
                    paddingTop: 6,
                },
                tabBarActiveTintColor: "#818cf8",
                tabBarInactiveTintColor: "#475569",
                tabBarLabelStyle: { fontSize: 10, fontWeight: "600", letterSpacing: 0.2 },
                tabBarIconStyle: { marginTop: 2 },
            }}
        >
            {TAB_CONFIG.map(tab => (
                <Tab.Screen
                    key={tab.name}
                    name={tab.name}
                    component={tab.component}
                    options={{
                        tabBarLabel: tab.label,
                        tabBarIcon: ({ color }) => (
                            <MaterialCommunityIcons name={tab.icon} size={22} color={color} />
                        ),
                    }}
                />
            ))}
        </Tab.Navigator>
    );
};

export default AppNavigator;
