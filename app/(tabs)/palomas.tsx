import {
  contarFiltrosActivos,
  FILTROS_INICIALES,
  FiltrosPaloma,
  FiltrosPalomasModal,
} from "@/components/FiltrosPalomasModal";
import { PalomaLista } from "@/components/PalomaLista";
import { LoftColors } from "@/constants/theme";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ETIQUETA_ESTADO: Record<string, string> = {
  activa: "Activa",
  vendida: "Vendida",
  prestada: "Prestada",
  extraviada: "Extraviada",
  retirada: "Retirada",
  fallecida: "Fallecida",
};

export default function PalomasScreen() {
  const { palomas } = usePalomaStore();
  const { parejas } = useParejaStore();
  const [filtros, setFiltros] = useState<FiltrosPaloma>(FILTROS_INICIALES);
  const [busqueda, setBusqueda] = useState("");
  const [modalFiltrosVisible, setModalFiltrosVisible] = useState(false);

  const totalPalomas = palomas.length;
  const totalMachos = palomas.filter((p) => p.sexo === "macho").length;
  const totalHembras = palomas.filter((p) => p.sexo === "hembra").length;
  const totalParejas = parejas.length;

  const filtrosActivos = contarFiltrosActivos(filtros);

  const limpiarTodo = () => {
    setFiltros(FILTROS_INICIALES);
    setBusqueda("");
  };

  // Chips visibles para filtros extra activos (Año, Estado, Línea, Color, Raza)
  const chipsActivos: { key: string; label: string; onRemove: () => void }[] =
    [];
  if (filtros.anio) {
    chipsActivos.push({
      key: "anio",
      label: `Año: ${filtros.anio}`,
      onRemove: () => setFiltros((f) => ({ ...f, anio: "" })),
    });
  }
  if (filtros.estado !== "todos") {
    chipsActivos.push({
      key: "estado",
      label: `Estado: ${ETIQUETA_ESTADO[filtros.estado] || filtros.estado}`,
      onRemove: () => setFiltros((f) => ({ ...f, estado: "todos" })),
    });
  }
  if (filtros.asociacion) {
    chipsActivos.push({
      key: "asociacion",
      label: `Asociación: ${filtros.asociacion}`,
      onRemove: () => setFiltros((f) => ({ ...f, asociacion: "" })),
    });
  }
  if (filtros.linea) {
    chipsActivos.push({
      key: "linea",
      label: `Línea: ${filtros.linea}`,
      onRemove: () => setFiltros((f) => ({ ...f, linea: "" })),
    });
  }
  if (filtros.color) {
    chipsActivos.push({
      key: "color",
      label: `Color: ${filtros.color}`,
      onRemove: () => setFiltros((f) => ({ ...f, color: "" })),
    });
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      {/* Cabecera Fija de Control */}
      <View className="bg-surface border-b-2 border-border-strong px-4 pt-4 pb-4">
        <View className="w-full max-w-3xl mx-auto">
          {/* Fila 1: Título + Botón Nueva */}
          <View className="flex-row justify-between items-center gap-2 mb-3">
            <View className="flex-row items-center flex-1 min-w-0">
              <View className="bg-primary-soft w-10 h-10 rounded-xl items-center justify-center mr-2.5 border border-emerald-300 shrink-0">
                <MaterialCommunityIcons
                  name="bird"
                  size={24}
                  color={LoftColors.primary}
                />
              </View>
              <Text
                className="text-2xl font-extrabold text-ink flex-1 min-w-0"
                numberOfLines={1}
              >
                Mis Palomas
              </Text>
            </View>

            <Link href="/paloma/nueva" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Registrar nueva paloma"
                className="bg-primary active:bg-primary-dark min-h-[46px] px-4 py-2 rounded-xl flex-row items-center shrink-0 shadow-sm"
              >
                <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
                <Text className="text-white font-bold text-base ml-1">
                  Nueva
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Fila 2: Buscador a ancho completo */}
          <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[50px] mb-2.5">
            <MaterialCommunityIcons
              name="magnify"
              size={22}
              color={LoftColors.inkSecondary}
            />
            <TextInput
              className="flex-1 min-w-0 text-ink text-base ml-2 py-2"
              placeholder="Buscar por anillo, año, línea o nombre..."
              placeholderTextColor={LoftColors.placeholder}
              value={busqueda}
              onChangeText={setBusqueda}
              returnKeyType="search"
              accessibilityLabel="Buscar paloma por anillo, año, raza, línea o nombre"
            />
            {busqueda.length > 0 && (
              <Pressable
                onPress={() => setBusqueda("")}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Limpiar búsqueda"
                className="bg-surface-muted p-1.5 rounded-lg shrink-0"
              >
                <MaterialCommunityIcons
                  name="close"
                  size={18}
                  color={LoftColors.ink}
                />
              </Pressable>
            )}
          </View>

          {/* Fila 3: Filtros (50%) + Parejas (50%) */}
          <View className="flex-row gap-2.5 mb-3">
            <Pressable
              onPress={() => setModalFiltrosVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir filtros avanzados, ${filtrosActivos} activos`}
              className={`flex-1 min-h-[48px] px-3 py-2 rounded-xl border-2 flex-row items-center justify-center active:opacity-80 ${
                filtrosActivos > 0
                  ? "bg-primary border-primary-dark"
                  : "bg-canvas border-border-strong"
              }`}
            >
              <MaterialCommunityIcons
                name="filter-variant"
                size={20}
                color={filtrosActivos > 0 ? "#FFFFFF" : LoftColors.ink}
              />
              <Text
                className={`font-extrabold text-base ml-1.5 ${
                  filtrosActivos > 0 ? "text-white" : "text-ink"
                }`}
                numberOfLines={1}
              >
                Filtros{filtrosActivos > 0 ? ` (${filtrosActivos})` : ""}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/parejas" as any)}
              accessibilityRole="button"
              accessibilityLabel={`Ir a registro de parejas (${totalParejas})`}
              className="flex-1 bg-accent-soft border-2 border-amber-400 active:opacity-80 min-h-[48px] px-3 py-2 rounded-xl flex-row items-center justify-center"
            >
              <MaterialCommunityIcons
                name="heart-multiple"
                size={20}
                color={LoftColors.accent}
              />
              <Text
                className="text-ink font-extrabold text-base ml-1.5"
                numberOfLines={1}
              >
                Parejas ({totalParejas})
              </Text>
            </Pressable>
          </View>

          {/* Contadores / Filtros Rápidos de Sexo */}
          <View className="flex-row gap-2.5">
            <Pressable
              onPress={() => setFiltros((f) => ({ ...f, sexo: "todos" }))}
              accessibilityRole="button"
              accessibilityState={{ selected: filtros.sexo === "todos" }}
              className={`flex-1 min-h-[54px] px-3 py-2 rounded-xl border-2 justify-center ${
                filtros.sexo === "todos"
                  ? "bg-primary border-primary-dark"
                  : "bg-canvas border-border-strong"
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  filtros.sexo === "todos"
                    ? "text-emerald-100"
                    : "text-ink-secondary"
                }`}
              >
                Todas
              </Text>
              <Text
                className={`text-xl font-extrabold ${
                  filtros.sexo === "todos" ? "text-white" : "text-ink"
                }`}
              >
                {totalPalomas}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFiltros((f) => ({ ...f, sexo: "macho" }))}
              accessibilityRole="button"
              accessibilityState={{ selected: filtros.sexo === "macho" }}
              className={`flex-1 min-h-[54px] px-3 py-2 rounded-xl border-2 justify-center ${
                filtros.sexo === "macho"
                  ? "bg-male-ink border-blue-900"
                  : "bg-male-bg border-blue-300"
              }`}
            >
              <View className="flex-row items-center">
                <MaterialCommunityIcons
                  name="gender-male"
                  size={16}
                  color={
                    filtros.sexo === "macho" ? "#DBEAFE" : LoftColors.maleInk
                  }
                />
                <Text
                  className={`text-sm font-bold ml-1 ${
                    filtros.sexo === "macho"
                      ? "text-blue-100"
                      : "text-male-ink"
                  }`}
                >
                  Machos
                </Text>
              </View>
              <Text
                className={`text-xl font-extrabold ${
                  filtros.sexo === "macho" ? "text-white" : "text-male-ink"
                }`}
              >
                {totalMachos}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFiltros((f) => ({ ...f, sexo: "hembra" }))}
              accessibilityRole="button"
              accessibilityState={{ selected: filtros.sexo === "hembra" }}
              className={`flex-1 min-h-[54px] px-3 py-2 rounded-xl border-2 justify-center ${
                filtros.sexo === "hembra"
                  ? "bg-female-ink border-pink-900"
                  : "bg-female-bg border-pink-300"
              }`}
            >
              <View className="flex-row items-center">
                <MaterialCommunityIcons
                  name="gender-female"
                  size={16}
                  color={
                    filtros.sexo === "hembra" ? "#FCE7F3" : LoftColors.femaleInk
                  }
                />
                <Text
                  className={`text-sm font-bold ml-1 ${
                    filtros.sexo === "hembra"
                      ? "text-pink-100"
                      : "text-female-ink"
                  }`}
                >
                  Hembras
                </Text>
              </View>
              <Text
                className={`text-xl font-extrabold ${
                  filtros.sexo === "hembra" ? "text-white" : "text-female-ink"
                }`}
              >
                {totalHembras}
              </Text>
            </Pressable>
          </View>

          {/* Etiquetas de Filtros Activos (removibles en 1 toque) */}
          {chipsActivos.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mt-3"
              contentContainerStyle={{ gap: 8, alignItems: "center" }}
            >
              {chipsActivos.map((chip) => (
                <Pressable
                  key={chip.key}
                  onPress={chip.onRemove}
                  accessibilityRole="button"
                  accessibilityLabel={`Quitar filtro ${chip.label}`}
                  className="bg-primary-soft border border-emerald-400 px-3 py-1.5 rounded-full flex-row items-center active:opacity-75"
                >
                  <Text className="text-primary font-bold text-sm mr-1.5">
                    {chip.label}
                  </Text>
                  <MaterialCommunityIcons
                    name="close-circle"
                    size={18}
                    color={LoftColors.primary}
                  />
                </Pressable>
              ))}

              <Pressable
                onPress={limpiarTodo}
                accessibilityRole="button"
                className="bg-danger-soft border border-red-300 px-3 py-1.5 rounded-full"
              >
                <Text className="text-danger font-bold text-sm">
                  Limpiar todos
                </Text>
              </Pressable>
            </ScrollView>
          )}
        </View>
      </View>

      {/* Lista de Palomas */}
      <PalomaLista
        filtros={filtros}
        busqueda={busqueda}
        onLimpiarFiltros={limpiarTodo}
      />

      {/* Modal de Filtros Combinables */}
      <FiltrosPalomasModal
        visible={modalFiltrosVisible}
        palomas={palomas}
        filtros={filtros}
        busqueda={busqueda}
        onChangeFiltros={setFiltros}
        onLimpiar={() => setFiltros(FILTROS_INICIALES)}
        onClose={() => setModalFiltrosVisible(false)}
      />
    </SafeAreaView>
  );
}
