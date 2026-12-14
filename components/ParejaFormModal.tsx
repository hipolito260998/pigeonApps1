import { LoftColors } from "@/constants/theme";
import { parejaService } from "@/services/parejaService";
import { useAuthStore } from "@/store/authStore";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";
import { Paloma, Pareja } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

interface ParejaFormModalProps {
  visible: boolean;
  parejaAEditar?: Pareja | null;
  onClose: () => void;
}

export const ParejaFormModal: React.FC<ParejaFormModalProps> = ({
  visible,
  parejaAEditar,
  onClose,
}) => {
  const { user } = useAuthStore();
  const { palomas } = usePalomaStore();
  const { parejas } = useParejaStore();

  const [machoId, setMachoId] = useState<string>("");
  const [hembraId, setHembraId] = useState<string>("");
  const [jaula, setJaula] = useState<string>("");
  const [notas, setNotas] = useState<string>("");
  const [estado, setEstado] = useState<"activa" | "separada">("activa");
  const [guardando, setGuardando] = useState(false);

  // Selector interno de Macho o Hembra
  const [selectorSexo, setSelectorSexo] = useState<"macho" | "hembra" | null>(
    null,
  );
  const [busquedaAve, setBusquedaAve] = useState("");

  useEffect(() => {
    if (visible) {
      if (parejaAEditar) {
        setMachoId(parejaAEditar.machoId);
        setHembraId(parejaAEditar.hembraId);
        setJaula(parejaAEditar.jaula || "");
        setNotas(parejaAEditar.notas || "");
        setEstado(parejaAEditar.estado || "activa");
      } else {
        setMachoId("");
        setHembraId("");
        setJaula("");
        setNotas("");
        setEstado("activa");
      }
      setSelectorSexo(null);
      setBusquedaAve("");
    }
  }, [visible, parejaAEditar]);

  const machos = useMemo(
    () => palomas.filter((p) => p.sexo === "macho"),
    [palomas],
  );
  const hembras = useMemo(
    () => palomas.filter((p) => p.sexo === "hembra"),
    [palomas],
  );

  const machoSeleccionado = useMemo(
    () => palomas.find((p) => p.id === machoId),
    [palomas, machoId],
  );
  const hembraSeleccionada = useMemo(
    () => palomas.find((p) => p.id === hembraId),
    [palomas, hembraId],
  );

  const listaSelector: Paloma[] = useMemo(() => {
    if (!selectorSexo) return [];
    const base = selectorSexo === "macho" ? machos : hembras;
    const q = busquedaAve.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.anillo?.toLowerCase().includes(q) ||
        p.nombre?.toLowerCase().includes(q) ||
        p.raza?.toLowerCase().includes(q) ||
        p.linea?.toLowerCase().includes(q) ||
        p.color?.toLowerCase().includes(q),
    );
  }, [selectorSexo, machos, hembras, busquedaAve]);

  const handleGuardar = async () => {
    if (!user?.uid) {
      Toast.show({
        type: "error",
        text1: "Sin sesión",
        text2: "Vuelve a iniciar sesión para guardar",
      });
      return;
    }

    if (!machoId || !hembraId) {
      Toast.show({
        type: "error",
        text1: "Faltan datos",
        text2: "Selecciona tanto al Macho como a la Hembra",
      });
      return;
    }

    // Evitar duplicar exactamente la misma pareja activa
    if (!parejaAEditar) {
      const yaExisteActiva = parejas.some(
        (p) =>
          p.estado === "activa" &&
          p.machoId === machoId &&
          p.hembraId === hembraId,
      );
      if (yaExisteActiva) {
        Toast.show({
          type: "error",
          text1: "Pareja ya registrada",
          text2: "Este macho y esta hembra ya forman una pareja activa",
        });
        return;
      }
    }

    setGuardando(true);
    try {
      if (parejaAEditar) {
        await parejaService.actualizarPareja(user.uid, {
          ...parejaAEditar,
          machoId,
          hembraId,
          jaula: jaula.trim() || undefined,
          notas: notas.trim() || undefined,
          estado,
          updatedAt: new Date(),
        });
        Toast.show({
          type: "success",
          text1: "Pareja actualizada",
          text2: "Los cambios se guardaron correctamente",
        });
      } else {
        await parejaService.crearPareja(user.uid, {
          machoId,
          hembraId,
          jaula: jaula.trim() || undefined,
          notas: notas.trim() || undefined,
          estado,
          fechaEmparejamiento: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        Toast.show({
          type: "success",
          text1: "Pareja registrada",
          text2: "Se guardó la pareja en tu palomar",
        });
      }
      onClose();
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo guardar la pareja",
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-black/60 px-3 py-6">
        <View className="bg-canvas w-full max-w-2xl rounded-3xl overflow-hidden border-2 border-border-strong shadow-2xl max-h-[92%]">
          {/* Cabecera */}
          <View className="px-4 py-3.5 bg-surface border-b-2 border-border-strong flex-row justify-between items-center gap-2">
            <View className="flex-row items-center flex-1 min-w-0">
              <View className="bg-primary-soft p-2 rounded-xl mr-2.5 border border-emerald-300 shrink-0">
                <MaterialCommunityIcons
                  name={selectorSexo ? "magnify" : "heart-multiple-outline"}
                  size={22}
                  color={LoftColors.primary}
                />
              </View>
              <Text
                className="text-xl font-extrabold text-ink flex-1 min-w-0"
                numberOfLines={1}
              >
                {selectorSexo === "macho"
                  ? "Elegir Macho"
                  : selectorSexo === "hembra"
                    ? "Elegir Hembra"
                    : parejaAEditar
                      ? "Editar Pareja"
                      : "Nueva Pareja"}
              </Text>
            </View>

            <Pressable
              onPress={() => {
                if (selectorSexo) {
                  setSelectorSexo(null);
                  setBusquedaAve("");
                } else {
                  onClose();
                }
              }}
              accessibilityRole="button"
              className="bg-surface-muted border-2 border-border-strong min-h-[44px] px-3 py-2 rounded-xl flex-row items-center shrink-0 active:opacity-80"
            >
              <MaterialCommunityIcons
                name={selectorSexo ? "arrow-left" : "close"}
                size={18}
                color={LoftColors.ink}
              />
              <Text className="text-ink font-bold text-sm ml-1">
                {selectorSexo ? "Volver" : "Cerrar"}
              </Text>
            </Pressable>
          </View>

          {/* Vista B: Selector Buscable de Machos o Hembras */}
          {selectorSexo ? (
            <View className="flex-1">
              <View className="px-4 pt-4 pb-3 bg-surface border-b border-border-strong">
                <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[52px]">
                  <MaterialCommunityIcons
                    name="magnify"
                    size={24}
                    color={LoftColors.inkSecondary}
                  />
                  <TextInput
                    className="flex-1 text-ink text-lg ml-2.5 py-2"
                    placeholder="Buscar por número de anillo o nombre..."
                    placeholderTextColor={LoftColors.placeholder}
                    value={busquedaAve}
                    onChangeText={setBusquedaAve}
                    autoFocus
                  />
                  {busquedaAve.length > 0 && (
                    <Pressable
                      onPress={() => setBusquedaAve("")}
                      className="bg-surface-muted px-2.5 py-1.5 rounded-lg"
                    >
                      <Text className="text-ink font-bold text-sm">Limpiar</Text>
                    </Pressable>
                  )}
                </View>
              </View>

              <ScrollView
                className="flex-1"
                contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
                keyboardShouldPersistTaps="handled"
              >
                {listaSelector.length === 0 ? (
                  <View className="bg-surface p-6 rounded-2xl border-2 border-border-strong items-center">
                    <MaterialCommunityIcons
                      name="bird"
                      size={40}
                      color={LoftColors.inkSecondary}
                    />
                    <Text className="text-xl font-bold text-ink text-center mt-3 mb-2">
                      No hay {selectorSexo === "macho" ? "machos" : "hembras"}{" "}
                      disponibles
                    </Text>
                    <Text className="text-base text-ink-secondary text-center leading-6 mb-4">
                      {busquedaAve.trim()
                        ? "Ninguna paloma coincide con ese número de anillo o nombre."
                        : `Primero registra al menos ${selectorSexo === "macho" ? "un macho" : "una hembra"} en Mis Palomas.`}
                    </Text>
                    {!busquedaAve.trim() && (
                      <Pressable
                        onPress={() => {
                          onClose();
                          router.push("/paloma/nueva");
                        }}
                        className="bg-primary min-h-[50px] px-5 py-3 rounded-xl flex-row items-center"
                      >
                        <MaterialCommunityIcons
                          name="plus"
                          size={22}
                          color="#FFFFFF"
                        />
                        <Text className="text-white font-bold text-base ml-1.5">
                          Registrar Paloma
                        </Text>
                      </Pressable>
                    )}
                  </View>
                ) : (
                  listaSelector.map((ave) => {
                    const esMacho = ave.sexo === "macho";
                    const estaSeleccionada =
                      (selectorSexo === "macho" && ave.id === machoId) ||
                      (selectorSexo === "hembra" && ave.id === hembraId);

                    return (
                      <Pressable
                        key={ave.id}
                        onPress={() => {
                          if (selectorSexo === "macho") {
                            setMachoId(ave.id);
                          } else {
                            setHembraId(ave.id);
                          }
                          setSelectorSexo(null);
                          setBusquedaAve("");
                        }}
                        accessibilityRole="button"
                        className={`p-4 mb-3 rounded-2xl border-2 flex-row items-center justify-between active:opacity-80 ${
                          estaSeleccionada
                            ? "bg-primary-soft border-primary"
                            : "bg-surface border-border-strong"
                        }`}
                      >
                        <View className="flex-1 pr-3">
                          <View className="flex-row flex-wrap items-center gap-2 mb-1.5">
                            <View className="bg-accent-soft border border-amber-400 px-3 py-1 rounded-lg flex-row items-center">
                              <MaterialCommunityIcons
                                name="tag-outline"
                                size={16}
                                color={LoftColors.accent}
                              />
                              <Text className="text-ink font-extrabold text-base ml-1.5">
                                {ave.anillo}
                              </Text>
                            </View>

                            <View
                              className={`px-2.5 py-1 rounded-lg border flex-row items-center ${
                                esMacho
                                  ? "bg-male-bg border-blue-300"
                                  : "bg-female-bg border-pink-300"
                              }`}
                            >
                              <MaterialCommunityIcons
                                name={esMacho ? "gender-male" : "gender-female"}
                                size={16}
                                color={
                                  esMacho
                                    ? LoftColors.maleInk
                                    : LoftColors.femaleInk
                                }
                              />
                              <Text
                                className={`text-sm font-bold ml-1 ${
                                  esMacho ? "text-male-ink" : "text-female-ink"
                                }`}
                              >
                                {esMacho ? "Macho" : "Hembra"}
                              </Text>
                            </View>
                          </View>

                          <Text className="text-lg font-extrabold text-ink">
                            {ave.nombre}
                          </Text>
                          <Text className="text-base text-ink-secondary">
                            {[ave.raza, ave.linea, ave.color]
                              .filter(Boolean)
                              .join(" • ")}
                          </Text>
                        </View>

                        <MaterialCommunityIcons
                          name={
                            estaSeleccionada
                              ? "check-circle"
                              : "chevron-right"
                          }
                          size={28}
                          color={
                            estaSeleccionada
                              ? LoftColors.primary
                              : LoftColors.inkSecondary
                          }
                        />
                      </Pressable>
                    );
                  })
                )}
              </ScrollView>
            </View>
          ) : (
            /* Vista A: Formulario Principal de Pareja */
            <ScrollView
              contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text className="text-base text-ink-secondary mb-4 leading-6">
                Elige un <Text className="font-bold text-ink">Macho</Text> y una{" "}
                <Text className="font-bold text-ink">Hembra</Text> de tus
                palomas registradas. El número de anillo y sexo se toman
                automáticamente.
              </Text>

              {/* Selector de Macho */}
              <View className="mb-4">
                <Text className="text-base font-extrabold text-male-ink uppercase tracking-wider mb-2">
                  1. Macho *
                </Text>
                <Pressable
                  onPress={() => {
                    setSelectorSexo("macho");
                    setBusquedaAve("");
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Seleccionar macho para la pareja"
                  className={`p-4 min-h-[76px] rounded-2xl border-2 flex-row items-center justify-between active:opacity-80 ${
                    machoSeleccionado
                      ? "bg-male-bg border-blue-400"
                      : "bg-surface border-border-strong"
                  }`}
                >
                  <View className="flex-row items-center flex-1 pr-2">
                    <View className="bg-surface w-12 h-12 rounded-xl items-center justify-center mr-3 border border-blue-300">
                      <MaterialCommunityIcons
                        name="gender-male"
                        size={28}
                        color={LoftColors.maleInk}
                      />
                    </View>
                    <View className="flex-1">
                      {machoSeleccionado ? (
                        <>
                          <View className="flex-row items-center flex-wrap gap-2 mb-0.5">
                            <Text className="text-lg font-extrabold text-ink">
                              {machoSeleccionado.nombre}
                            </Text>
                            <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md">
                              <Text className="text-ink font-extrabold text-sm">
                                Anillo: {machoSeleccionado.anillo}
                              </Text>
                            </View>
                          </View>
                          <Text className="text-base text-male-ink font-bold">
                            Macho •{" "}
                            {[machoSeleccionado.raza, machoSeleccionado.linea]
                              .filter(Boolean)
                              .join(" · ")}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text className="text-lg font-bold text-ink">
                            Tocar para elegir Macho
                          </Text>
                          <Text className="text-sm text-ink-secondary">
                            {machos.length}{" "}
                            {machos.length === 1
                              ? "macho registrado"
                              : "machos registrados"}
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={26}
                    color={LoftColors.inkSecondary}
                  />
                </Pressable>
              </View>

              {/* Selector de Hembra */}
              <View className="mb-5">
                <Text className="text-base font-extrabold text-female-ink uppercase tracking-wider mb-2">
                  2. Hembra *
                </Text>
                <Pressable
                  onPress={() => {
                    setSelectorSexo("hembra");
                    setBusquedaAve("");
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Seleccionar hembra para la pareja"
                  className={`p-4 min-h-[76px] rounded-2xl border-2 flex-row items-center justify-between active:opacity-80 ${
                    hembraSeleccionada
                      ? "bg-female-bg border-pink-400"
                      : "bg-surface border-border-strong"
                  }`}
                >
                  <View className="flex-row items-center flex-1 pr-2">
                    <View className="bg-surface w-12 h-12 rounded-xl items-center justify-center mr-3 border border-pink-300">
                      <MaterialCommunityIcons
                        name="gender-female"
                        size={28}
                        color={LoftColors.femaleInk}
                      />
                    </View>
                    <View className="flex-1">
                      {hembraSeleccionada ? (
                        <>
                          <View className="flex-row items-center flex-wrap gap-2 mb-0.5">
                            <Text className="text-lg font-extrabold text-ink">
                              {hembraSeleccionada.nombre}
                            </Text>
                            <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md">
                              <Text className="text-ink font-extrabold text-sm">
                                Anillo: {hembraSeleccionada.anillo}
                              </Text>
                            </View>
                          </View>
                          <Text className="text-base text-female-ink font-bold">
                            Hembra •{" "}
                            {[hembraSeleccionada.raza, hembraSeleccionada.linea]
                              .filter(Boolean)
                              .join(" · ")}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text className="text-lg font-bold text-ink">
                            Tocar para elegir Hembra
                          </Text>
                          <Text className="text-sm text-ink-secondary">
                            {hembras.length}{" "}
                            {hembras.length === 1
                              ? "hembra registrada"
                              : "hembras registradas"}
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={26}
                    color={LoftColors.inkSecondary}
                  />
                </Pressable>
              </View>

              {/* Datos Opcionales */}
              <View className="bg-surface p-4 rounded-2xl border-2 border-border-strong mb-5">
                <Text className="text-base font-bold text-ink mb-2">
                  Número de Jaula o Nombre (opcional)
                </Text>
                <TextInput
                  className="bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 border-border-strong text-ink text-base mb-4"
                  placeholder="Ej: Jaula 3 o Pareja 1"
                  placeholderTextColor={LoftColors.placeholder}
                  value={jaula}
                  onChangeText={setJaula}
                  editable={!guardando}
                />

                <Text className="text-base font-bold text-ink mb-2">
                  Estado de la pareja
                </Text>
                <View className="flex-row gap-3 mb-4">
                  <Pressable
                    onPress={() => setEstado("activa")}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: estado === "activa" }}
                    className={`flex-1 min-h-[50px] rounded-xl border-2 flex-row items-center justify-center ${
                      estado === "activa"
                        ? "bg-primary border-primary-dark"
                        : "bg-canvas border-border-strong"
                    }`}
                  >
                    <MaterialCommunityIcons
                      name="check-circle-outline"
                      size={20}
                      color={estado === "activa" ? "#FFFFFF" : LoftColors.ink}
                    />
                    <Text
                      className={`text-base font-bold ml-1.5 ${
                        estado === "activa" ? "text-white" : "text-ink"
                      }`}
                    >
                      Activa
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setEstado("separada")}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: estado === "separada" }}
                    className={`flex-1 min-h-[50px] rounded-xl border-2 flex-row items-center justify-center ${
                      estado === "separada"
                        ? "bg-accent border-amber-800"
                        : "bg-canvas border-border-strong"
                    }`}
                  >
                    <MaterialCommunityIcons
                      name="pause-circle-outline"
                      size={20}
                      color={estado === "separada" ? "#FFFFFF" : LoftColors.ink}
                    />
                    <Text
                      className={`text-base font-bold ml-1.5 ${
                        estado === "separada" ? "text-white" : "text-ink"
                      }`}
                    >
                      Separada
                    </Text>
                  </Pressable>
                </View>

                <Text className="text-base font-bold text-ink mb-2">
                  Notas (opcional)
                </Text>
                <TextInput
                  className="bg-canvas px-4 py-3 rounded-xl border-2 border-border-strong text-ink text-lg min-h-[90px]"
                  placeholder="Ej: Excelente cría, temporada 2026..."
                  placeholderTextColor={LoftColors.placeholder}
                  value={notas}
                  onChangeText={setNotas}
                  multiline
                  textAlignVertical="top"
                  editable={!guardando}
                />
              </View>

              {/* Botones Finales */}
              <View className="flex-row gap-3">
                <Pressable
                  onPress={onClose}
                  disabled={guardando}
                  accessibilityRole="button"
                  className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[56px] rounded-2xl justify-center items-center active:opacity-80"
                >
                  <Text className="text-ink font-bold text-lg">Cancelar</Text>
                </Pressable>

                <Pressable
                  onPress={handleGuardar}
                  disabled={guardando}
                  accessibilityRole="button"
                  className="flex-1 bg-primary active:bg-primary-dark min-h-[56px] rounded-2xl flex-row justify-center items-center shadow-sm"
                >
                  {guardando ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="content-save-outline"
                        size={22}
                        color="#FFFFFF"
                      />
                      <Text className="text-white font-bold text-lg ml-2">
                        Guardar
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};
