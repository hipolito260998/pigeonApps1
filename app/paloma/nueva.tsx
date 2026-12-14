import { CrearPalomaForm } from "@/components/CrearPalomaForm";
import { LoftColors } from "@/constants/theme";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function NuevaPalomaScreen() {
  const params = useLocalSearchParams();
  const padreId =
    typeof params.padreId === "string" ? params.padreId : undefined;
  const madreId =
    typeof params.madreId === "string" ? params.madreId : undefined;

  const insets = useSafeAreaInsets();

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
            <View className="bg-primary-soft p-2 rounded-xl mr-2.5 border border-emerald-300 shrink-0">
              <MaterialCommunityIcons
                name="bird"
                size={22}
                color={LoftColors.primary}
              />
            </View>
            <Text
              className="text-lg font-extrabold text-ink flex-1 min-w-0 leading-6"
              numberOfLines={2}
            >
              Registrar Paloma
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Cerrar formulario"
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
        <CrearPalomaForm padreId={padreId} madreId={madreId} />
      </View>
    </View>
  );
}
