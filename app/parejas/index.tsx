import { BarraInferiorNav } from "@/components/BarraInferiorNav";
import { ParejaFormModal } from "@/components/ParejaFormModal";
import { LoftColors } from "@/constants/theme";
import { parejaService } from "@/services/parejaService";
import { useAuthStore } from "@/store/authStore";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";
import { Paloma, Pareja } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

type FiltroEstado = "todas" | "activa" | "separada";

export default function ParejasScreen() {
  const { user } = useAuthStore();
  const { palomas } = usePalomaStore();
  const { parejas } = useParejaStore();

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todas");
  const [modalFormVisible, setModalFormVisible] = useState(false);
  const [parejaAEditar, setParejaAEditar] = useState<Pareja | null>(null);
  const [parejaAEliminar, setParejaAEliminar] = useState<Pareja | null>(null);

  const palomasPorId = useMemo(() => {
    const map = new Map<string, Paloma>();
    palomas.forEach((p) => map.set(p.id, p));
    return map;
  }, [palomas]);

  const totalActivas = parejas.filter((p) => p.estado !== "separada").length;
  const totalSeparadas = parejas.filter((p) => p.estado === "separada").length;

  const parejasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();

    return parejas.filter((pareja) => {
      if (filtroEstado === "activa" && pareja.estado === "separada") {
        return false;
      }
      if (filtroEstado === "separada" && pareja.estado !== "separada") {
        return false;
      }

      if (!q) return true;

      const macho = palomasPorId.get(pareja.machoId);
      const hembra = palomasPorId.get(pareja.hembraId);

      return (
        pareja.jaula?.toLowerCase().includes(q) ||
        pareja.notas?.toLowerCase().includes(q) ||
        macho?.anillo?.toLowerCase().includes(q) ||
        macho?.nombre?.toLowerCase().includes(q) ||
        hembra?.anillo?.toLowerCase().includes(q) ||
        hembra?.nombre?.toLowerCase().includes(q)
      );
    });
  }, [parejas, filtroEstado, busqueda, palomasPorId]);

  const confirmarEliminarPareja = async () => {
    if (!user?.uid || !parejaAEliminar) return;
    try {
      await parejaService.eliminarPareja(user.uid, parejaAEliminar.id);
      Toast.show({
        type: "success",
        text1: "Pareja eliminada",
        text2: "Las palomas siguen guardadas en tu lista",
      });
      setParejaAEliminar(null);
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo eliminar la pareja",
      });
    }
  };

  const abrirPaloma = (id: string) => {
    router.push({ pathname: "/paloma/[id]", params: { id } });
  };

  const registrarCriaDePareja = (pareja: Pareja) => {
    router.push({
      pathname: "/paloma/nueva",
      params: {
        padreId: pareja.machoId,
        madreId: pareja.hembraId,
      },
    });
  };

  const renderAveBox = (
    ave: Paloma | undefined,
    rol: "macho" | "hembra",
  ) => {
    const esMacho = rol === "macho";
    const foto = ave?.fotos?.[0] || ave?.foto;

    if (!ave) {
      return (
        <View className="bg-surface-muted p-3.5 rounded-2xl border-2 border-border-strong">
          <Text className="text-sm font-extrabold uppercase text-ink-secondary">
            {esMacho ? "Macho" : "Hembra"}
          </Text>
          <Text className="text-base text-ink-secondary italic mt-1">
            Esta paloma ya no está en el registro
          </Text>
        </View>
      );
    }

    return (
      <Pressable
        onPress={() => abrirPaloma(ave.id)}
        accessibilityRole="button"
        accessibilityLabel={`Abrir ficha del ${esMacho ? "macho" : "hembra"} ${ave.nombre}, anillo ${ave.anillo}`}
        className={`p-3.5 rounded-2xl border-2 flex-row items-center justify-between active:opacity-80 ${
          esMacho
            ? "bg-male-bg border-blue-300"
            : "bg-female-bg border-pink-300"
        }`}
      >
        <View className="flex-row items-center flex-1 pr-2">
          {foto ? (
            <Image
              source={{ uri: foto }}
              className="w-14 h-14 rounded-xl bg-surface border border-border-strong mr-3"
              resizeMode="cover"
            />
          ) : (
            <View className="w-14 h-14 rounded-xl bg-surface items-center justify-center mr-3 border border-border-strong">
              <MaterialCommunityIcons
                name={esMacho ? "gender-male" : "gender-female"}
                size={28}
                color={esMacho ? LoftColors.maleInk : LoftColors.femaleInk}
              />
            </View>
          )}

          <View className="flex-1">
            <View className="flex-row flex-wrap items-center gap-1.5 mb-1">
              <View className="flex-row items-center">
                <MaterialCommunityIcons
                  name={esMacho ? "gender-male" : "gender-female"}
                  size={16}
                  color={esMacho ? LoftColors.maleInk : LoftColors.femaleInk}
                />
                <Text
                  className={`text-sm font-extrabold uppercase ml-0.5 ${
                    esMacho ? "text-male-ink" : "text-female-ink"
                  }`}
                >
                  {esMacho ? "Macho" : "Hembra"}
                </Text>
              </View>

              <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md">
                <Text className="text-ink font-extrabold text-sm">
                  Anillo: {ave.anillo}
                </Text>
              </View>
            </View>

            <Text className="text-lg font-extrabold text-ink" numberOfLines={1}>
              {ave.nombre}
            </Text>
            <Text className="text-sm text-ink-secondary font-medium">
              {[ave.linea || ave.raza, ave.color].filter(Boolean).join(" • ")}
            </Text>
          </View>
        </View>

        <MaterialCommunityIcons
          name="chevron-right"
          size={24}
          color={LoftColors.inkSecondary}
        />
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Cabecera de Búsqueda y Filtros */}
      <View className="bg-surface border-b-2 border-border-strong px-4 py-4">
        <View className="w-full max-w-3xl mx-auto">
          <View className="flex-row justify-between items-center mb-3 gap-2">
            <View className="flex-1 min-w-0">
              <Text
                className="text-xl font-extrabold text-ink"
                numberOfLines={1}
              >
                Parejas del Palomar
              </Text>
              <Text className="text-sm text-ink-secondary">
                {totalActivas}{" "}
                {totalActivas === 1 ? "pareja activa" : "parejas activas"}
              </Text>
            </View>

            <Pressable
              onPress={() => {
                setParejaAEditar(null);
                setModalFormVisible(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Registrar nueva pareja"
              className="bg-primary active:bg-primary-dark min-h-[46px] px-3.5 py-2 rounded-xl flex-row items-center shrink-0 shadow-sm"
            >
              <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
              <Text className="text-white font-bold text-base ml-1">
                Nueva
              </Text>
            </Pressable>
          </View>

          {/* Buscador */}
          <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[52px] mb-3.5">
            <MaterialCommunityIcons
              name="magnify"
              size={24}
              color={LoftColors.inkSecondary}
            />
            <TextInput
              className="flex-1 text-ink text-lg ml-2.5 py-2"
              placeholder="Buscar por anillo, nombre o jaula..."
              placeholderTextColor={LoftColors.placeholder}
              value={busqueda}
              onChangeText={setBusqueda}
            />
            {busqueda.length > 0 && (
              <Pressable
                onPress={() => setBusqueda("")}
                className="bg-surface-muted px-2.5 py-1.5 rounded-lg"
              >
                <Text className="text-ink font-bold text-sm">Limpiar</Text>
              </Pressable>
            )}
          </View>

          {/* Filtros de Estado */}
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setFiltroEstado("todas")}
              accessibilityRole="button"
              className={`flex-1 min-h-[52px] px-1.5 py-1.5 rounded-xl border-2 items-center justify-center ${
                filtroEstado === "todas"
                  ? "bg-primary border-primary-dark"
                  : "bg-canvas border-border-strong"
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  filtroEstado === "todas" ? "text-white" : "text-ink"
                }`}
              >
                Todas
              </Text>
              <Text
                className={`text-xs font-bold ${
                  filtroEstado === "todas"
                    ? "text-emerald-100"
                    : "text-ink-secondary"
                }`}
              >
                ({parejas.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFiltroEstado("activa")}
              accessibilityRole="button"
              className={`flex-1 min-h-[52px] px-1.5 py-1.5 rounded-xl border-2 items-center justify-center ${
                filtroEstado === "activa"
                  ? "bg-primary border-primary-dark"
                  : "bg-primary-soft border-emerald-300"
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  filtroEstado === "activa" ? "text-white" : "text-primary"
                }`}
              >
                Activas
              </Text>
              <Text
                className={`text-xs font-bold ${
                  filtroEstado === "activa"
                    ? "text-emerald-100"
                    : "text-primary"
                }`}
              >
                ({totalActivas})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFiltroEstado("separada")}
              accessibilityRole="button"
              className={`flex-1 min-h-[52px] px-1.5 py-1.5 rounded-xl border-2 items-center justify-center ${
                filtroEstado === "separada"
                  ? "bg-accent border-amber-800"
                  : "bg-accent-soft border-amber-300"
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  filtroEstado === "separada" ? "text-white" : "text-accent"
                }`}
              >
                Separadas
              </Text>
              <Text
                className={`text-xs font-bold ${
                  filtroEstado === "separada"
                    ? "text-amber-100"
                    : "text-accent"
                }`}
              >
                ({totalSeparadas})
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Lista de Parejas */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 40,
        }}
      >
        <View className="w-full max-w-3xl mx-auto">
          {parejasFiltradas.length === 0 ? (
            <View className="bg-surface rounded-3xl p-7 border-2 border-border-strong items-center mt-4 shadow-sm">
              <View className="bg-primary-soft w-16 h-16 rounded-full items-center justify-center mb-4 border border-emerald-300">
                <MaterialCommunityIcons
                  name="heart-multiple-outline"
                  size={34}
                  color={LoftColors.primary}
                />
              </View>
              <Text className="text-2xl font-extrabold text-ink text-center mb-2">
                {parejas.length === 0
                  ? "Aún no hay parejas registradas"
                  : "Sin resultados con ese filtro"}
              </Text>
              <Text className="text-base text-ink-secondary text-center leading-6 mb-5">
                {parejas.length === 0
                  ? "Forma parejas seleccionando un Macho y una Hembra ya registrados para llevar el control de sus crías."
                  : "Prueba limpiando el buscador o cambiando el filtro de estado."}
              </Text>
              {parejas.length === 0 && (
                <Pressable
                  onPress={() => {
                    setParejaAEditar(null);
                    setModalFormVisible(true);
                  }}
                  accessibilityRole="button"
                  className="bg-primary active:bg-primary-dark min-h-[54px] px-6 py-3.5 rounded-2xl flex-row items-center justify-center w-full"
                >
                  <MaterialCommunityIcons
                    name="plus"
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text className="text-white font-bold text-lg ml-2">
                    Registrar Primera Pareja
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            parejasFiltradas.map((pareja, idx) => {
              const macho = palomasPorId.get(pareja.machoId);
              const hembra = palomasPorId.get(pareja.hembraId);
              const hijos = palomas.filter(
                (p) =>
                  p.padreId === pareja.machoId && p.madreId === pareja.hembraId,
              );
              const esActiva = pareja.estado !== "separada";

              return (
                <View
                  key={pareja.id}
                  className="bg-surface rounded-3xl p-5 mb-5 border-2 border-border-strong shadow-sm"
                >
                  {/* Encabezado de la Pareja */}
                  <View className="flex-row items-center justify-between gap-2 mb-4 pb-3 border-b border-border-strong">
                    <View className="flex-row items-center flex-1">
                      <View className="bg-primary-soft p-2 rounded-xl mr-3 border border-emerald-300">
                        <MaterialCommunityIcons
                          name="heart-multiple"
                          size={22}
                          color={LoftColors.primary}
                        />
                      </View>
                      <View className="flex-1">
                        <Text className="text-xl font-extrabold text-ink">
                          {pareja.jaula?.trim() || `Pareja #${idx + 1}`}
                        </Text>
                        <Text className="text-sm text-ink-secondary">
                          Desde{" "}
                          {new Date(
                            pareja.fechaEmparejamiento,
                          ).toLocaleDateString("es-MX", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </Text>
                      </View>
                    </View>

                    <View
                      className={`px-3 py-1.5 rounded-full border ${
                        esActiva
                          ? "bg-emerald-100 border-emerald-300"
                          : "bg-amber-100 border-amber-300"
                      }`}
                    >
                      <Text
                        className={`text-sm font-bold ${
                          esActiva ? "text-primary" : "text-accent"
                        }`}
                      >
                        {esActiva ? "Activa" : "Separada"}
                      </Text>
                    </View>
                  </View>

                  {/* Macho y Hembra */}
                  <View className="gap-3 mb-4">
                    {renderAveBox(macho, "macho")}
                    {renderAveBox(hembra, "hembra")}
                  </View>

                  {/* Notas */}
                  {pareja.notas ? (
                    <View className="bg-canvas p-3.5 rounded-xl border border-border-strong mb-4">
                      <Text className="text-sm font-bold text-ink-secondary mb-1">
                        Notas:
                      </Text>
                      <Text className="text-base text-ink leading-6">
                        {pareja.notas}
                      </Text>
                    </View>
                  ) : null}

                  {/* Pichones / Crías automáticos */}
                  <View className="bg-canvas p-4 rounded-2xl border-2 border-border-strong mb-4">
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-row items-center">
                        <MaterialCommunityIcons
                          name="bird"
                          size={22}
                          color={LoftColors.primary}
                        />
                        <Text className="text-lg font-extrabold text-ink ml-2">
                          Pichones / Crías ({hijos.length})
                        </Text>
                      </View>
                    </View>

                    {hijos.length > 0 ? (
                      <View className="gap-2 mb-3.5">
                        {hijos.map((hijo) => {
                          const hijoMacho = hijo.sexo === "macho";
                          return (
                            <Pressable
                              key={hijo.id}
                              onPress={() => abrirPaloma(hijo.id)}
                              accessibilityRole="button"
                              className="bg-surface p-3 rounded-xl border border-border-strong flex-row items-center justify-between active:bg-surface-muted"
                            >
                              <View className="flex-1 pr-2">
                                <Text className="text-base font-extrabold text-ink">
                                  {hijo.nombre}
                                </Text>
                                <View className="flex-row flex-wrap items-center gap-2 mt-1">
                                  <Text className="text-sm font-bold text-accent">
                                    Anillo: {hijo.anillo}
                                  </Text>
                                  <Text
                                    className={`text-sm font-bold ${
                                      hijoMacho
                                        ? "text-male-ink"
                                        : "text-female-ink"
                                    }`}
                                  >
                                    • {hijoMacho ? "Macho" : "Hembra"}
                                  </Text>
                                </View>
                              </View>
                              <MaterialCommunityIcons
                                name="chevron-right"
                                size={22}
                                color={LoftColors.primary}
                              />
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : (
                      <Text className="text-base text-ink-secondary mb-3.5">
                        Todavía no hay pichones anotados de esta pareja.
                      </Text>
                    )}

                    {/* Botón rápido para registrar cría nueva pre-llenando padre y madre */}
                    <Pressable
                      onPress={() => registrarCriaDePareja(pareja)}
                      accessibilityRole="button"
                      accessibilityLabel="Registrar cría nueva de esta pareja"
                      className="bg-primary active:bg-primary-dark min-h-[50px] px-4 py-3 rounded-xl flex-row items-center justify-center shadow-sm"
                    >
                      <MaterialCommunityIcons
                        name="plus-circle-outline"
                        size={20}
                        color="#FFFFFF"
                      />
                      <Text
                        className="text-white font-bold text-base ml-2"
                        numberOfLines={1}
                      >
                        Registrar Cría (Pichón)
                      </Text>
                    </Pressable>
                  </View>

                  {/* Acciones de la Pareja */}
                  <View className="flex-row gap-3">
                    <Pressable
                      onPress={() => {
                        setParejaAEditar(pareja);
                        setModalFormVisible(true);
                      }}
                      accessibilityRole="button"
                      className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[48px] rounded-xl flex-row items-center justify-center active:opacity-80"
                    >
                      <MaterialCommunityIcons
                        name="pencil-outline"
                        size={20}
                        color={LoftColors.ink}
                      />
                      <Text className="text-ink font-bold text-base ml-1.5">
                        Editar
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setParejaAEliminar(pareja)}
                      accessibilityRole="button"
                      className="flex-1 bg-danger-soft border-2 border-red-300 min-h-[48px] rounded-xl flex-row items-center justify-center active:opacity-80"
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={20}
                        color={LoftColors.danger}
                      />
                      <Text className="text-danger font-bold text-base ml-1.5">
                        Eliminar
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Modal Crear / Editar Pareja */}
      <ParejaFormModal
        visible={modalFormVisible}
        parejaAEditar={parejaAEditar}
        onClose={() => {
          setModalFormVisible(false);
          setParejaAEditar(null);
        }}
      />

      {/* Modal Confirmar Eliminación */}
      <Modal
        visible={Boolean(parejaAEliminar)}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setParejaAEliminar(null)}
      >
        <View className="flex-1 justify-center items-center bg-black/60 px-5">
          <View className="bg-surface w-full max-w-md rounded-3xl p-6 border-2 border-border-strong items-center shadow-xl">
            <View className="bg-danger-soft w-16 h-16 rounded-full justify-center items-center mb-4 border-2 border-red-300">
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={32}
                color={LoftColors.danger}
              />
            </View>
            <Text className="text-2xl font-extrabold text-ink mb-2 text-center">
              ¿Eliminar esta pareja?
            </Text>
            <Text className="text-ink-secondary text-lg text-center leading-6 mb-6">
              Solo se quitará del registro de parejas. Tus palomas y sus crías{" "}
              <Text className="font-bold text-ink">no se borrarán</Text>.
            </Text>

            <View className="flex-row gap-3 w-full">
              <Pressable
                onPress={() => setParejaAEliminar(null)}
                accessibilityRole="button"
                className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[54px] rounded-xl justify-center items-center active:opacity-80"
              >
                <Text className="text-ink font-bold text-lg">Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={confirmarEliminarPareja}
                accessibilityRole="button"
                className="flex-1 bg-danger min-h-[54px] rounded-xl justify-center items-center active:opacity-85"
              >
                <Text className="text-white font-bold text-lg">
                  Sí, eliminar
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      {/* Barra Inferior Persistente */}
      <BarraInferiorNav seccionActiva="ninguna" />
    </View>
  );
}
