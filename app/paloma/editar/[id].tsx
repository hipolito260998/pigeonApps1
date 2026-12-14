import { CrearPalomaForm } from "@/components/CrearPalomaForm";
import { LoftColors } from "@/constants/theme";
import { usePalomaStore } from "@/store/palomaStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function EditarPalomaScreen() {
  const params = useLocalSearchParams();
  const palomaId = typeof params.id === "string" ? params.id : "";
  const { palomas } = usePalomaStore();
  const insets = useSafeAreaInsets();

  const paloma = palomas.find((p) => p.id === palomaId);

  if (!paloma) {
    return null;
  }

  return (
    <View
      className="flex-1 justify-center items-center px-3"
      style={{
        backgroundColor: "rgba(28, 25, 23, 0.6)",
        paddingTop: insets.top > 0 ? insets.top + 8 : 16,
        paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 16,
      }}
    >
      <View className="bg-canvas w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex-1 border-2 border-border-strong">
        <View className="px-4 py-3.5 bg-surface border-b-2 border-border-strong flex-row justify-between items-center gap-2">
          <View className="flex-row items-center flex-1 min-w-0">
            <View className="bg-accent-soft p-2 rounded-xl mr-2.5 border border-amber-300 shrink-0">
              <MaterialCommunityIcons
                name="pencil-outline"
                size={22}
                color={LoftColors.accent}
              />
            </View>
            <Text
              className="text-lg font-extrabold text-ink flex-1 min-w-0 leading-6"
              numberOfLines={2}
            >
              Editar Paloma
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Cerrar editor"
            className="bg-surface-muted border-2 border-border-strong min-h-[44px] px-3 py-2 rounded-xl flex-row items-center shrink-0 active:opacity-80"
          >
            <MaterialCommunityIcons
              name="close"
              size={18}
              color={LoftColors.ink}
            />
            <Text className="text-ink font-bold text-sm ml-1">Cerrar</Text>
          </Pressable>
        </View>
        <CrearPalomaForm palomaAEditar={paloma} />
      </View>
    </View>
  );
}
