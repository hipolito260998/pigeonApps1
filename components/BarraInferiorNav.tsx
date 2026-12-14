import { LoftColors } from "@/constants/theme";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface BarraInferiorNavProps {
  seccionActiva?: "inicio" | "palomas" | "perfil" | "ninguna";
}

export const BarraInferiorNav: React.FC<BarraInferiorNavProps> = ({
  seccionActiva = "ninguna",
}) => {
  const insets = useSafeAreaInsets();

  const irATab = (ruta: "/(tabs)" | "/(tabs)/palomas" | "/(tabs)/perfil") => {
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace(ruta);
  };

  const paddingBottom =
    Platform.OS === "ios" ? Math.max(insets.bottom, 20) : 10;

  return (
    <View
      className="bg-surface border-t-2 border-border-strong flex-row items-center justify-around pt-2.5"
      style={{
        paddingBottom,
        minHeight: Platform.OS === "ios" ? 86 : 76,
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
      }}
    >
      <Pressable
        onPress={() => irATab("/(tabs)")}
        accessibilityRole="tab"
        accessibilityLabel="Ir a Inicio del palomar"
        className="flex-1 items-center justify-center py-1 active:opacity-70"
      >
        <MaterialCommunityIcons
          name={
            seccionActiva === "inicio"
              ? "home-variant"
              : "home-variant-outline"
          }
          size={30}
          color={
            seccionActiva === "inicio"
              ? LoftColors.primary
              : LoftColors.inkSecondary
          }
        />
        <Text
          className="mt-0.5 font-bold"
          style={{
            fontSize: 14,
            color:
              seccionActiva === "inicio"
                ? LoftColors.primary
                : LoftColors.inkSecondary,
          }}
        >
          Inicio
        </Text>
      </Pressable>

      <Pressable
        onPress={() => irATab("/(tabs)/palomas")}
        accessibilityRole="tab"
        accessibilityLabel="Ir a lista de Mis Palomas"
        className="flex-1 items-center justify-center py-1 active:opacity-70"
      >
        <MaterialCommunityIcons
          name="bird"
          size={30}
          color={
            seccionActiva === "palomas"
              ? LoftColors.primary
              : LoftColors.inkSecondary
          }
        />
        <Text
          className="mt-0.5 font-bold"
          style={{
            fontSize: 14,
            color:
              seccionActiva === "palomas"
                ? LoftColors.primary
                : LoftColors.inkSecondary,
          }}
        >
          Palomas
        </Text>
      </Pressable>

      <Pressable
        onPress={() => irATab("/(tabs)/perfil")}
        accessibilityRole="tab"
        accessibilityLabel="Ir a Mi Perfil"
        className="flex-1 items-center justify-center py-1 active:opacity-70"
      >
        <MaterialCommunityIcons
          name={
            seccionActiva === "perfil"
              ? "account-circle"
              : "account-circle-outline"
          }
          size={30}
          color={
            seccionActiva === "perfil"
              ? LoftColors.primary
              : LoftColors.inkSecondary
          }
        />
        <Text
          className="mt-0.5 font-bold"
          style={{
            fontSize: 14,
            color:
              seccionActiva === "perfil"
                ? LoftColors.primary
                : LoftColors.inkSecondary,
          }}
        >
          Perfil
        </Text>
      </Pressable>
    </View>
  );
};
