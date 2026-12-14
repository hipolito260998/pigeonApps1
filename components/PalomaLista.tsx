import {
  contarFiltrosActivos,
  FILTROS_INICIALES,
  filtrarPalomas,
  FiltrosPaloma,
} from "@/components/FiltrosPalomasModal";
import { LoftColors } from "@/constants/theme";
import { usePalomaStore } from "@/store/palomaStore";
import { Paloma } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { PalomaCard } from "./PalomaCard";

interface PalomaListaProps {
  filtro?: "todas" | "padres" | "madres";
  filtros?: FiltrosPaloma;
  busqueda?: string;
  onLimpiarFiltros?: () => void;
}

export const PalomaLista: React.FC<PalomaListaProps> = ({
  filtro = "todas",
  filtros,
  busqueda = "",
  onLimpiarFiltros,
}) => {
  const { palomas, cargando, error } = usePalomaStore();
  const [refreshing, setRefreshing] = useState(false);

  const filtrosEfectivos: FiltrosPaloma = React.useMemo(() => {
    if (filtros) return filtros;
    return {
      ...FILTROS_INICIALES,
      sexo:
        filtro === "padres"
          ? "macho"
          : filtro === "madres"
            ? "hembra"
            : "todos",
    };
  }, [filtros, filtro]);

  const palomasFilter = React.useMemo(
    () => filtrarPalomas(palomas, filtrosEfectivos, busqueda),
    [palomas, filtrosEfectivos, busqueda],
  );

  const handlePalomaPress = (paloma: Paloma) => {
    router.push({
      pathname: "/paloma/[id]",
      params: { id: paloma.id },
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  if (cargando && palomasFilter.length === 0) {
    return (
      <View className="flex-1 justify-center items-center px-6">
        <ActivityIndicator size="large" color={LoftColors.primary} />
        <Text className="text-ink text-lg font-bold mt-4">
          Cargando palomas...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center px-6">
        <View className="bg-danger-soft border-2 border-red-300 p-6 rounded-2xl max-w-md w-full items-center">
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={40}
            color={LoftColors.danger}
          />
          <Text className="text-danger text-lg font-bold mt-2 text-center">
            {error}
          </Text>
        </View>
      </View>
    );
  }

  const tieneFiltro =
    busqueda.trim().length > 0 || contarFiltrosActivos(filtrosEfectivos) > 0;

  if (palomasFilter.length === 0) {
    return (
      <View className="flex-1 justify-center items-center px-6">
        <View className="bg-surface border-2 border-border-strong rounded-3xl p-7 max-w-md w-full items-center shadow-sm">
          <View className="bg-primary-soft w-16 h-16 rounded-full items-center justify-center mb-4 border border-emerald-300">
            <MaterialCommunityIcons
              name={tieneFiltro ? "filter-off-outline" : "bird"}
              size={34}
              color={LoftColors.primary}
            />
          </View>
          <Text className="text-xl font-extrabold text-ink text-center mb-2">
            {tieneFiltro
              ? "Ninguna paloma coincide"
              : "Todavía no hay palomas registradas"}
          </Text>
          <Text className="text-ink-secondary text-base text-center leading-6 mb-5">
            {tieneFiltro
              ? "No encontramos palomas con esa combinación de filtros. Puedes quitarlos para volver a ver todas."
              : "Toca el botón de abajo para anotar la primera paloma de tu palomar."}
          </Text>

          {tieneFiltro && onLimpiarFiltros ? (
            <Pressable
              onPress={onLimpiarFiltros}
              accessibilityRole="button"
              className="bg-primary active:bg-primary-dark min-h-[54px] px-6 py-3.5 rounded-2xl flex-row items-center justify-center w-full"
            >
              <MaterialCommunityIcons
                name="filter-remove-outline"
                size={22}
                color="#FFFFFF"
              />
              <Text className="text-white font-bold text-lg ml-2">
                Quitar todos los filtros
              </Text>
            </Pressable>
          ) : !tieneFiltro ? (
            <Pressable
              onPress={() => router.push("/paloma/nueva")}
              accessibilityRole="button"
              className="bg-primary active:bg-primary-dark min-h-[54px] px-6 py-3.5 rounded-2xl flex-row items-center justify-center w-full"
            >
              <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
              <Text className="text-white font-bold text-lg ml-2">
                Registrar Paloma
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <Animated.FlatList
      data={palomasFilter}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        tieneFiltro ? (
          <View className="w-full max-w-3xl mx-auto mb-3 flex-row items-center justify-between px-1">
            <Text className="text-base font-bold text-ink-secondary">
              Mostrando{" "}
              <Text className="text-primary font-extrabold">
                {palomasFilter.length}
              </Text>{" "}
              de {palomas.length} palomas
            </Text>
            {onLimpiarFiltros && (
              <Pressable
                onPress={onLimpiarFiltros}
                hitSlop={8}
                className="px-3 py-1 rounded-lg bg-surface border border-border-strong"
              >
                <Text className="text-sm font-bold text-ink">Ver todas</Text>
              </Pressable>
            )}
          </View>
        ) : null
      }
      renderItem={({ item }) => (
        <View className="w-full max-w-3xl mx-auto">
          <PalomaCard paloma={item} onPress={handlePalomaPress} />
        </View>
      )}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 32,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={LoftColors.primary}
          colors={[LoftColors.primary]}
        />
      }
    />
  );
};
