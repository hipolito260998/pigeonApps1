import { ArbolGenealogicoPaloma } from "@/components/ArbolGenealogicoPaloma";
import { BarraInferiorNav } from "@/components/BarraInferiorNav";
import { LoftColors } from "@/constants/theme";
import { palomaService } from "@/services/palomaService";
import { useAuthStore } from "@/store/authStore";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const formatearFecha = (fecha?: Date | string) => {
  if (!fecha) return "No registrada";
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return "No registrada";
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatearEstado = (estado: string) => {
  switch (estado) {
    case "activa":
      return {
        label: "Activa",
        bg: "bg-emerald-100 border-emerald-300",
        text: "text-primary",
      };
    case "vendida":
      return {
        label: "Vendida",
        bg: "bg-blue-100 border-blue-300",
        text: "text-male-ink",
      };
    case "prestada":
      return {
        label: "Prestada",
        bg: "bg-purple-100 border-purple-300",
        text: "text-purple-800",
      };
    case "extraviada":
      return {
        label: "Extraviada",
        bg: "bg-orange-100 border-orange-300",
        text: "text-orange-800",
      };
    case "fallecida":
      return {
        label: "Fallecida",
        bg: "bg-red-100 border-red-300",
        text: "text-danger",
      };
    case "retirada":
      return {
        label: "Retirada",
        bg: "bg-amber-100 border-amber-300",
        text: "text-accent",
      };
    default:
      return {
        label: estado,
        bg: "bg-surface-muted border-border-strong",
        text: "text-ink",
      };
  }
};

export default function DetailsPalomaScreen() {
  const params = useLocalSearchParams();
  const palomaId = typeof params.id === "string" ? params.id : "";
  const { palomas, setPalomaSeleccionada } = usePalomaStore();
  const { parejas } = useParejaStore();
  const { user } = useAuthStore();

  const [modalVacuna, setModalVacuna] = useState(false);
  const [nombreVacuna, setNombreVacuna] = useState("");
  const [fechaVacuna, setFechaVacuna] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [modalEliminarVacuna, setModalEliminarVacuna] = useState(false);
  const [vacunaAEliminar, setVacunaAEliminar] = useState<string | null>(null);

  const [modalFotoVisible, setModalFotoVisible] = useState(false);
  const [fotoSeleccionada, setFotoSeleccionada] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get("window").width;
  const galleryWidth = Math.min(screenWidth - 32, 864);

  const paloma = palomas.find((p) => p.id === palomaId);

  useEffect(() => {
    if (paloma) {
      setPalomaSeleccionada(paloma);
    }
  }, [paloma, setPalomaSeleccionada]);

  const agregarVacuna = async () => {
    if (!nombreVacuna.trim() || !paloma) return;
    if (!user?.uid) return;

    try {
      const nuevaVacuna = {
        id: Date.now().toString(),
        nombre: nombreVacuna.trim(),
        fecha: fechaVacuna.toISOString() as unknown as Date,
      };
      const vacunasActualizadas = [...(paloma.vacunas || []), nuevaVacuna];
      await palomaService.actualizarPaloma(user.uid, {
        ...paloma,
        vacunas: vacunasActualizadas,
      });
      setModalVacuna(false);
      setNombreVacuna("");
      setFechaVacuna(new Date());
    } catch (error) {
      console.error(error);
    }
  };

  const eliminarVacuna = (idVacuna: string) => {
    setVacunaAEliminar(idVacuna);
    setModalEliminarVacuna(true);
  };

  const confirmarEliminacion = async () => {
    if (!paloma || !user?.uid || !vacunaAEliminar) return;

    try {
      const vacunasActualizadas =
        paloma.vacunas?.filter((v) => v.id !== vacunaAEliminar) || [];
      await palomaService.actualizarPaloma(user.uid, {
        ...paloma,
        vacunas: vacunasActualizadas,
      });
      setModalEliminarVacuna(false);
      setVacunaAEliminar(null);
    } catch (error) {
      console.error("Error al eliminar vacuna:", error);
    }
  };

  if (!paloma) {
    return (
      <View className="flex-1 bg-canvas justify-center items-center px-6">
        <View className="bg-surface border-2 border-border-strong p-6 rounded-3xl max-w-md w-full items-center">
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={44}
            color={LoftColors.danger}
          />
          <Text className="text-ink text-xl font-bold mt-3 text-center">
            Paloma no encontrada
          </Text>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            className="mt-5 bg-primary min-h-[50px] px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-bold text-lg">Volver</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const esMacho = paloma.sexo === "macho";
  const estado = formatearEstado(paloma.estado);
  const anioPaloma =
    paloma.anio ||
    (paloma.fechaNacimiento && !Number.isNaN(new Date(paloma.fechaNacimiento).getTime())
      ? String(new Date(paloma.fechaNacimiento).getFullYear())
      : "No registrado");
  const lineaPaloma =
    paloma.linea?.trim() || paloma.raza?.trim() || "No registrada";
  const asociacionPaloma = paloma.asociacion?.trim()
    ? paloma.asociacionSiglas
      ? `${paloma.asociacionSiglas} — ${paloma.asociacion}`
      : paloma.asociacion
    : "";
  const parejaPadres = parejas.find(
    (par) => par.machoId === paloma.padreId && par.hembraId === paloma.madreId,
  );
  const fotosArray =
    paloma.fotos && paloma.fotos.length > 0
      ? paloma.fotos
      : paloma.foto
        ? [paloma.foto]
        : [];

  return (
    <View className="flex-1 bg-canvas">
      {/* Barra Superior de Ficha */}
      <View className="px-4 py-3.5 bg-surface border-b-2 border-border-strong">
        <View className="w-full max-w-4xl mx-auto flex-row justify-between items-center gap-2.5">
          <View className="flex-1 min-w-0">
            <Text className="text-xl font-extrabold text-ink" numberOfLines={2}>
              {paloma.nombre}
            </Text>
            <View className="flex-row flex-wrap items-center gap-1.5 mt-1.5">
              <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-lg flex-row items-center">
                <MaterialCommunityIcons
                  name="tag-outline"
                  size={15}
                  color={LoftColors.accent}
                />
                <Text className="text-ink font-extrabold text-sm ml-1">
                  Anillo: {paloma.anillo}
                </Text>
              </View>
              <View className={`px-2.5 py-0.5 rounded-full border ${estado.bg}`}>
                <Text className={`text-xs font-bold ${estado.text}`}>
                  {estado.label}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => router.push(`/paloma/editar/${paloma.id}` as any)}
            accessibilityRole="button"
            accessibilityLabel="Editar ficha de esta paloma"
            className="bg-primary active:bg-primary-dark min-h-[46px] px-3.5 py-2 rounded-xl flex-row items-center shrink-0 shadow-sm"
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={18}
              color="#FFFFFF"
            />
            <Text className="text-white text-base font-bold ml-1.5">
              Editar
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Contenido Principal */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 40,
        }}
      >
        <View className="w-full max-w-4xl mx-auto">
          {/* Galería de Fotos */}
          {fotosArray.length > 0 ? (
            <View className="bg-surface rounded-3xl overflow-hidden border-2 border-border-strong mb-5 shadow-sm">
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                className="h-72 bg-stone-900"
              >
                {fotosArray.map((url, index) => (
                  <Pressable
                    key={index}
                    onPress={() => {
                      setFotoSeleccionada(url);
                      setModalFotoVisible(true);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver foto ${index + 1} en pantalla completa`}
                    style={{ width: galleryWidth, height: 288 }}
                  >
                    <Image
                      source={{ uri: url }}
                      className="w-full h-full"
                      resizeMode="contain"
                    />
                  </Pressable>
                ))}
              </ScrollView>
              <View className="px-4 py-3 bg-surface flex-row justify-between items-center border-t border-border-strong">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons
                    name="magnify-plus-outline"
                    size={20}
                    color={LoftColors.primary}
                  />
                  <Text className="text-ink-secondary text-base font-medium ml-1.5">
                    Toca la foto para verla más grande
                  </Text>
                </View>
                {fotosArray.length > 1 && (
                  <View className="bg-surface-muted px-3 py-1 rounded-full border border-border-strong">
                    <Text className="text-ink font-bold text-sm">
                      {fotosArray.length} fotos
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ) : (
            <View className="bg-surface rounded-3xl p-8 border-2 border-border-strong justify-center items-center mb-5">
              <View className="bg-surface-muted w-20 h-20 rounded-full items-center justify-center mb-3 border border-border-strong">
                <MaterialCommunityIcons
                  name="camera-off-outline"
                  size={36}
                  color={LoftColors.inkSecondary}
                />
              </View>
              <Text className="text-ink font-bold text-lg">
                Sin foto registrada
              </Text>
              <Text className="text-ink-secondary text-base mt-1 text-center">
                Puedes subir fotos tocando el botón Editar arriba.
              </Text>
            </View>
          )}

          {/* Información del Ejemplar */}
          <View className="bg-surface p-5 rounded-3xl border-2 border-border-strong mb-5 shadow-sm">
            <View className="flex-row items-center mb-4 pb-3 border-b border-border-strong">
              <View className="bg-primary-soft p-2 rounded-xl mr-3">
                <MaterialCommunityIcons
                  name="card-account-details-outline"
                  size={24}
                  color={LoftColors.primary}
                />
              </View>
              <Text className="text-xl font-extrabold text-ink">
                Datos del Ejemplar
              </Text>
            </View>

            {asociacionPaloma ? (
              <View className="flex-row justify-between items-center gap-3 py-3.5 border-b border-border-strong">
                <Text className="text-base font-medium text-ink-secondary shrink-0">
                  Asociación
                </Text>
                <Text className="text-lg font-bold text-ink flex-1 text-right">
                  {asociacionPaloma}
                </Text>
              </View>
            ) : null}

            <View className="flex-row justify-between items-center gap-3 py-3.5 border-b border-border-strong">
              <Text className="text-base font-medium text-ink-secondary shrink-0">
                Año
              </Text>
              <Text className="text-lg font-bold text-ink flex-1 text-right">
                {anioPaloma}
              </Text>
            </View>

            <View className="flex-row justify-between items-center gap-3 py-3.5 border-b border-border-strong">
              <Text className="text-base font-medium text-ink-secondary shrink-0">
                Línea
              </Text>
              <Text className="text-lg font-bold text-ink flex-1 text-right">
                {lineaPaloma}
              </Text>
            </View>

            <View className="flex-row justify-between items-center gap-3 py-3.5 border-b border-border-strong">
              <Text className="text-base font-medium text-ink-secondary shrink-0">
                Sexo
              </Text>
              <View
                className={`px-3 py-1 rounded-lg border flex-row items-center ${
                  esMacho
                    ? "bg-male-bg border-blue-300"
                    : "bg-female-bg border-pink-300"
                }`}
              >
                <MaterialCommunityIcons
                  name={esMacho ? "gender-male" : "gender-female"}
                  size={18}
                  color={esMacho ? LoftColors.maleInk : LoftColors.femaleInk}
                />
                <Text
                  className={`text-base font-bold ml-1.5 ${
                    esMacho ? "text-male-ink" : "text-female-ink"
                  }`}
                >
                  {esMacho ? "Macho" : "Hembra"}
                </Text>
              </View>
            </View>

            <View className="flex-row justify-between items-center gap-3 py-3.5 border-b border-border-strong">
              <Text className="text-base font-medium text-ink-secondary shrink-0">
                Color / Plumaje
              </Text>
              <Text className="text-lg font-bold text-ink flex-1 text-right">
                {paloma.color}
              </Text>
            </View>

            {parejaPadres ? (
              <View className="flex-row justify-between items-center gap-3 py-3.5 border-b border-border-strong">
                <Text className="text-base font-medium text-ink-secondary shrink-0">
                  Pareja de Padres
                </Text>
                <Text className="text-lg font-bold text-primary flex-1 text-right">
                  {parejaPadres.jaula?.trim() || "Pareja registrada"}
                </Text>
              </View>
            ) : null}

            <View className="flex-row justify-between items-center pt-3.5">
              <Text className="text-base font-medium text-ink-secondary">
                Estado actual
              </Text>
              <View className={`px-3 py-1 rounded-full border ${estado.bg}`}>
                <Text className={`text-base font-bold ${estado.text}`}>
                  {estado.label}
                </Text>
              </View>
            </View>
          </View>

          {/* Vacunas */}
          <View className="bg-surface p-5 rounded-3xl border-2 border-border-strong mb-5 shadow-sm">
            <View className="flex-row justify-between items-center mb-4 pb-3 border-b border-border-strong gap-2">
              <View className="flex-row items-center flex-1">
                <View className="bg-primary-soft p-2 rounded-xl mr-3">
                  <MaterialCommunityIcons
                    name="needle"
                    size={24}
                    color={LoftColors.primary}
                  />
                </View>
                <Text className="text-xl font-extrabold text-ink">
                  Vacunas ({paloma.vacunas?.length || 0})
                </Text>
              </View>

              <Pressable
                onPress={() => setModalVacuna(true)}
                accessibilityRole="button"
                accessibilityLabel="Añadir nueva vacuna"
                className="bg-primary active:bg-primary-dark min-h-[46px] px-4 py-2 rounded-xl flex-row items-center"
              >
                <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
                <Text className="text-white text-base font-bold ml-1">
                  Añadir
                </Text>
              </Pressable>
            </View>

            {paloma.vacunas && paloma.vacunas.length > 0 ? (
              <View className="gap-3">
                {paloma.vacunas.map((vacuna) => (
                  <View
                    key={vacuna.id}
                    className="bg-canvas p-4 rounded-2xl border border-border-strong flex-row justify-between items-center gap-3"
                  >
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-ink">
                        {vacuna.nombre}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <MaterialCommunityIcons
                          name="calendar"
                          size={16}
                          color={LoftColors.inkSecondary}
                        />
                        <Text className="text-base text-ink-secondary ml-1.5">
                          {formatearFecha(vacuna.fecha)}
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => eliminarVacuna(vacuna.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Eliminar vacuna ${vacuna.nombre}`}
                      className="bg-danger-soft border border-red-300 min-h-[44px] px-3.5 py-2 rounded-xl flex-row items-center active:opacity-80"
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={LoftColors.danger}
                      />
                      <Text className="text-danger text-sm font-bold ml-1">
                        Quitar
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <View className="bg-canvas p-4 rounded-2xl border border-border-strong items-center">
                <Text className="text-ink-secondary text-base text-center">
                  No hay vacunas anotadas todavía para esta paloma.
                </Text>
              </View>
            )}
          </View>

          {/* Notas del Criador */}
          {paloma.notas ? (
            <View className="bg-surface p-5 rounded-3xl border-2 border-border-strong mb-5 shadow-sm">
              <View className="flex-row items-center mb-3 pb-3 border-b border-border-strong">
                <View className="bg-accent-soft p-2 rounded-xl mr-3">
                  <MaterialCommunityIcons
                    name="note-text-outline"
                    size={24}
                    color={LoftColors.accent}
                  />
                </View>
                <Text className="text-xl font-extrabold text-ink">
                  Notas del Criador
                </Text>
              </View>
              <Text className="text-ink text-lg leading-7">{paloma.notas}</Text>
            </View>
          ) : null}

          {/* Árbol Genealógico */}
          <ArbolGenealogicoPaloma palomaId={palomaId} />
        </View>
      </ScrollView>

      {/* Modal para Nueva Vacuna */}
      <Modal
        visible={modalVacuna}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setModalVacuna(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/60 px-5">
          <View className="bg-surface w-full max-w-md rounded-3xl p-6 border-2 border-border-strong shadow-xl">
            <View className="flex-row items-center mb-5">
              <View className="bg-primary-soft p-2.5 rounded-xl mr-3">
                <MaterialCommunityIcons
                  name="needle"
                  size={24}
                  color={LoftColors.primary}
                />
              </View>
              <Text className="text-2xl font-extrabold text-ink">
                Registrar Vacuna
              </Text>
            </View>

            <Text className="text-base font-bold text-ink mb-2">
              Nombre de la vacuna
            </Text>
            <TextInput
              className="bg-canvas border-2 border-border-strong rounded-xl px-4 py-3.5 min-h-[54px] text-ink text-lg mb-5"
              placeholder="Ej: Paramixovirus / Newcastle"
              placeholderTextColor={LoftColors.placeholder}
              value={nombreVacuna}
              onChangeText={setNombreVacuna}
              autoFocus
            />

            <View className="mb-6">
              <Text className="text-base font-bold text-ink mb-2">
                Fecha de aplicación
              </Text>
              {Platform.OS === "web" ? (
                <input
                  type="date"
                  value={fechaVacuna.toISOString().split("T")[0]}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const newDate = new Date(e.target.value);
                    newDate.setMinutes(
                      newDate.getMinutes() + newDate.getTimezoneOffset(),
                    );
                    setFechaVacuna(newDate);
                  }}
                  style={{
                    padding: "14px 16px",
                    borderRadius: "12px",
                    border: `2px solid ${LoftColors.border}`,
                    backgroundColor: LoftColors.canvas,
                    color: LoftColors.ink,
                    width: "100%",
                    fontSize: "18px",
                    fontFamily: "inherit",
                  }}
                />
              ) : Platform.OS === "ios" ? (
                <View className="items-baseline">
                  <DateTimePicker
                    value={fechaVacuna}
                    mode="date"
                    display="default"
                    onValueChange={(_event: any, selectedDate?: Date) => {
                      if (selectedDate) setFechaVacuna(selectedDate);
                    }}
                  />
                </View>
              ) : (
                <>
                  <Pressable
                    onPress={() => setShowDatePicker(true)}
                    className="bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 border-border-strong justify-center"
                  >
                    <Text className="text-ink text-lg font-medium">
                      {formatearFecha(fechaVacuna)}
                    </Text>
                  </Pressable>
                  {showDatePicker && (
                    <DateTimePicker
                      value={fechaVacuna}
                      mode="date"
                      display="default"
                      onValueChange={(_event: any, selectedDate?: Date) => {
                        setShowDatePicker(false);
                        if (selectedDate) setFechaVacuna(selectedDate);
                      }}
                    />
                  )}
                </>
              )}
            </View>

            <View className="flex-row gap-3">
              <Pressable
                onPress={() => {
                  setModalVacuna(false);
                  setNombreVacuna("");
                  setFechaVacuna(new Date());
                }}
                accessibilityRole="button"
                className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[54px] rounded-xl justify-center items-center active:opacity-80"
              >
                <Text className="text-center font-bold text-ink text-lg">
                  Cancelar
                </Text>
              </Pressable>
              <Pressable
                onPress={agregarVacuna}
                accessibilityRole="button"
                className="flex-1 bg-primary active:bg-primary-dark min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-center font-bold text-white text-lg">
                  Guardar
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para ver Foto en Pantalla Completa */}
      <Modal
        visible={modalFotoVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setModalFotoVisible(false)}
      >
        <View className="flex-1 bg-black justify-center items-center">
          <Pressable
            onPress={() => setModalFotoVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar vista de foto"
            style={{ top: Math.max(insets.top + 12, 24) }}
            className="absolute right-4 z-10 bg-white min-h-[46px] px-4 py-2 rounded-full flex-row items-center shadow-lg"
          >
            <MaterialCommunityIcons name="close" size={22} color={LoftColors.ink} />
            <Text className="text-ink font-extrabold text-base ml-1.5">
              Cerrar
            </Text>
          </Pressable>

          {fotoSeleccionada && (
            <Image
              source={{ uri: fotoSeleccionada }}
              className="w-full h-full"
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>

      {/* Modal para Confirmar Eliminación de Vacuna */}
      <Modal
        visible={modalEliminarVacuna}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setModalEliminarVacuna(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/60 px-5">
          <View className="bg-surface w-full max-w-md rounded-3xl p-6 items-center border-2 border-border-strong shadow-xl">
            <View className="bg-danger-soft w-16 h-16 rounded-full justify-center items-center mb-4 border-2 border-red-300">
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={32}
                color={LoftColors.danger}
              />
            </View>
            <Text className="text-2xl font-extrabold text-ink mb-2 text-center">
              ¿Quitar esta vacuna?
            </Text>
            <Text className="text-ink-secondary text-lg text-center leading-6 mb-6">
              Esta acción borrará el registro de la vacuna de forma permanente.
            </Text>

            <View className="flex-row gap-3 w-full">
              <Pressable
                onPress={() => {
                  setModalEliminarVacuna(false);
                  setVacunaAEliminar(null);
                }}
                accessibilityRole="button"
                className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[54px] rounded-xl justify-center items-center active:opacity-80"
              >
                <Text className="text-center font-bold text-ink text-lg">
                  Cancelar
                </Text>
              </Pressable>
              <Pressable
                onPress={confirmarEliminacion}
                accessibilityRole="button"
                className="flex-1 bg-danger min-h-[54px] rounded-xl justify-center items-center active:opacity-85"
              >
                <Text className="text-center font-bold text-white text-lg">
                  Sí, quitar
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      {/* Barra Inferior Persistente */}
      <BarraInferiorNav seccionActiva="palomas" />
    </View>
  );
}
