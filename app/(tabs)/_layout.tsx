import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Redirect, Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { LoftColors } from "@/constants/theme";
import { useAuthStore } from "@/store/authStore";

export default function TabLayout() {
  const { user, cargando } = useAuthStore();

  if (cargando) return null;
  if (!user) {
    return <Redirect href="/auth/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: LoftColors.primary,
        tabBarInactiveTintColor: LoftColors.inkSecondary,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: "700",
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: LoftColors.surface,
          borderTopWidth: 2,
          borderTopColor: LoftColors.border,
          paddingBottom: Platform.OS === "ios" ? 24 : 10,
          paddingTop: 10,
          minHeight: Platform.OS === "ios" ? 90 : 78,
          ...Platform.select({
            web: {
              boxShadow: "0px -4px 12px rgba(28, 25, 23, 0.08)" as any,
            },
            default: {
              elevation: 8,
              shadowColor: "#1C1917",
              shadowOpacity: 0.08,
              shadowRadius: 8,
            },
          }),
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarAccessibilityLabel: "Inicio del palomar",
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons
              name={focused ? "home-variant" : "home-variant-outline"}
              size={30}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="palomas"
        options={{
          title: "Palomas",
          tabBarAccessibilityLabel: "Lista de mis palomas",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="bird" size={30} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarAccessibilityLabel: "Mi perfil de criador",
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons
              name={focused ? "account-circle" : "account-circle-outline"}
              size={30}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
