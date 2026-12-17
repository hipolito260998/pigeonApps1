import { LoftColors } from "@/constants/theme";
import { catalogoService } from "@/services/catalogoService";
import { useAuthStore } from "@/store/authStore";
import { useCatalogoStore } from "@/store/catalogoStore";
import { CatalogoItem, TipoCatalogo } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import React, { useMemo, useState } from "react";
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

interface CatalogoSelectorModalProps {
  visible: boolean;
  tipo: TipoCatalogo;
  valorActual: string;
  onSelect: (item: CatalogoItem) => void;
  onClear?: () => void;
  onClose: () => void;
}

const LABELS: Record<
  TipoCatalogo,
  { titulo: string; singular: string; placeholder: string }
> = {
  asociaciones: {
    titulo: "Elegir Asociación",
    singular: "Asociación",
    placeholder: "Buscar por nombre o siglas...",
  },
  lineas: {
    titulo: "Elegir Línea",
    singular: "Línea",
    placeholder: "Buscar línea...",
  },
  colores: {
    titulo: "Elegir Color / Plumaje",
    singular: "Color",
    placeholder: "Buscar color...",
  },
};

export const CatalogoSelectorModal: React.FC<CatalogoSelectorModalProps> = ({
  visible,
  tipo,
  valorActual,
  onSelect,
  onClear,
  onClose,
}) => {
  const { isAdmin } = useAuthStore();
  const { asociaciones, lineas, colores } = useCatalogoStore();
  const [busqueda, setBusqueda] = useState("");
  const [nuevoValor, setNuevoValor] = useState("");
  const [nuevasSiglas, setNuevasSiglas] = useState("");
  const [agregando, setAgregando] = useState(false);

  const esAsociacion = tipo === "asociaciones";

  const lista = useMemo(() => {
    if (tipo === "asociaciones") return asociaciones;
    if (tipo === "lineas") return lineas;
    return colores;
  }, [tipo, asociaciones, lineas, colores]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter(
      (item) =>
        item.nombre.toLowerCase().includes(q) ||
        item.siglas?.toLowerCase().includes(q),
    );
  }, [lista, busqueda]);

  const info = LABELS[tipo];

  const cerrarModal = () => {
    setBusqueda("");
    setNuevoValor("");
    setNuevasSiglas("");
    onClose();
  };

  const handleAgregarRapido = async () => {
    const limpio = nuevoValor.trim();
    const siglasLimpias = nuevasSiglas.trim().toUpperCase();
    if (!limpio) return;
    if (esAsociacion && !siglasLimpias) {
      Toast.show({
        type: "error",
        text1: "Faltan las siglas",
        text2: "Escribe las siglas (Ej: FCM, ACJ)",
      });
      return;
    }

    const yaExiste = lista.find(
      (i) =>
        i.nombre.trim().toLowerCase() === limpio.toLowerCase() ||
        (esAsociacion && i.siglas?.trim().toUpperCase() === siglasLimpias),
    );
    if (yaExiste) {
      onSelect(yaExiste);
      cerrarModal();
      return;
    }

    setAgregando(true);
    try {
      const creado = await catalogoService.agregarItem(
        tipo,
        limpio,
        esAsociacion ? siglasLimpias : undefined,
      );
      onSelect(creado);
      Toast.show({
        type: "success",
        text1: `${info.singular} agregada`,
        text2: esAsociacion
          ? `${siglasLimpias} — ${limpio}`
          : `"${limpio}" quedó guardada en el catálogo`,
      });
      cerrarModal();
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo agregar al catálogo",
      });
    } finally {
      setAgregando(false);
    }
  };

  const puedeAgregar =
    nuevoValor.trim().length > 0 &&
    (!esAsociacion || nuevasSiglas.trim().length > 0);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={cerrarModal}
    >
      <View className="flex-1 justify-end bg-black/60">
        <View className="bg-surface rounded-t-3xl max-h-[88%] border-t-2 border-border-strong w-full max-w-2xl mx-auto overflow-hidden">
          {/* Cabecera */}
          <View className="px-4 py-3.5 border-b-2 border-border-strong flex-row justify-between items-center gap-2">
            <Text
              className="text-xl font-extrabold text-ink flex-1 min-w-0"
              numberOfLines={1}
            >
              {info.titulo}
            </Text>
            <Pressable
              onPress={cerrarModal}
              accessibilityRole="button"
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

          {/* Buscador */}
          <View className="px-4 pt-3 pb-2">
            <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[50px]">
              <MaterialCommunityIcons
                name="magnify"
                size={22}
                color={LoftColors.inkSecondary}
              />
              <TextInput
                className="flex-1 min-w-0 text-ink text-base ml-2 py-2"
                placeholder={info.placeholder}
                placeholderTextColor={LoftColors.placeholder}
                value={busqueda}
                onChangeText={setBusqueda}
              />
              {busqueda.length > 0 && (
                <Pressable
                  onPress={() => setBusqueda("")}
                  className="bg-surface-muted p-1.5 rounded-lg shrink-0"
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={16}
                    color={LoftColors.ink}
                  />
                </Pressable>
              )}
            </View>
          </View>

          {/* Atajo solo para Admin: agregar nueva opción al vuelo */}
          {isAdmin && (
            <View className="px-4 py-2.5 bg-primary-soft/60 border-y border-emerald-200">
              <Text className="text-sm font-extrabold text-primary mb-1.5">
                Admin: agregar nueva {info.singular.toLowerCase()} al catálogo
              </Text>
              {esAsociacion ? (
                <View className="gap-2">
                  <TextInput
                    className="w-full bg-surface px-3.5 py-2.5 min-h-[46px] rounded-xl border-2 border-emerald-300 text-ink text-base"
                    placeholder="Nombre de la asociación..."
                    placeholderTextColor={LoftColors.placeholder}
                    value={nuevoValor}
                    onChangeText={setNuevoValor}
                    editable={!agregando}
                  />
                  <View className="flex-row gap-2">
                    <TextInput
                      className="flex-1 min-w-0 bg-surface px-3.5 py-2.5 min-h-[46px] rounded-xl border-2 border-emerald-300 text-ink text-base font-extrabold"
                      placeholder="Siglas (Ej: FCM)"
                      placeholderTextColor={LoftColors.placeholder}
                      value={nuevasSiglas}
                      onChangeText={(txt) =>
                        setNuevasSiglas(txt.replace(/\s+/g, "").toUpperCase())
                      }
                      autoCapitalize="characters"
                      maxLength={12}
                      editable={!agregando}
                      onSubmitEditing={handleAgregarRapido}
                    />
                    <Pressable
                      onPress={handleAgregarRapido}
                      disabled={agregando || !puedeAgregar}
                      className={`min-h-[46px] px-4 rounded-xl flex-row items-center justify-center shrink-0 ${
                        puedeAgregar
                          ? "bg-primary active:bg-primary-dark"
                          : "bg-surface-muted border border-border-strong"
                      }`}
                    >
                      {agregando ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <MaterialCommunityIcons
                            name="plus"
                            size={20}
                            color={
                              puedeAgregar ? "#FFFFFF" : LoftColors.inkSecondary
                            }
                          />
                          <Text
                            className={`font-bold text-base ml-1 ${
                              puedeAgregar ? "text-white" : "text-ink-secondary"
                            }`}
                          >
                            Agregar
                          </Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View className="flex-row gap-2">
                  <TextInput
                    className="flex-1 min-w-0 bg-surface px-3.5 py-2.5 min-h-[48px] rounded-xl border-2 border-emerald-300 text-ink text-base"
                    placeholder={`Nueva ${info.singular.toLowerCase()}...`}
                    placeholderTextColor={LoftColors.placeholder}
                    value={nuevoValor}
                    onChangeText={setNuevoValor}
                    editable={!agregando}
                    onSubmitEditing={handleAgregarRapido}
                  />
                  <Pressable
                    onPress={handleAgregarRapido}
                    disabled={agregando || !puedeAgregar}
                    className={`min-h-[48px] px-3.5 rounded-xl flex-row items-center justify-center shrink-0 ${
                      puedeAgregar
                        ? "bg-primary active:bg-primary-dark"
                        : "bg-surface-muted border border-border-strong"
                    }`}
                  >
                    {agregando ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="plus"
                          size={20}
                          color={
                            puedeAgregar ? "#FFFFFF" : LoftColors.inkSecondary
                          }
                        />
                        <Text
                          className={`font-bold text-base ml-1 ${
                            puedeAgregar ? "text-white" : "text-ink-secondary"
                          }`}
                        >
                          Agregar
                        </Text>
                      </>
                    )}
                  </Pressable>
                </View>
              )}
            </View>
          )}

          {/* Lista de Opciones */}
          <ScrollView className="p-4" keyboardShouldPersistTaps="handled">
            {onClear && (
              <Pressable
                onPress={() => {
                  onClear();
                  cerrarModal();
                }}
                accessibilityRole="button"
                className="p-3.5 mb-2.5 rounded-2xl bg-surface-muted border border-border-strong flex-row items-center"
              >
                <MaterialCommunityIcons
                  name="close-circle-outline"
                  size={20}
                  color={LoftColors.inkSecondary}
                />
                <Text className="text-ink font-bold text-base ml-2">
                  Sin asociación / Quitar selección
                </Text>
              </Pressable>
            )}

            {filtrados.length === 0 ? (
              <View className="p-6 items-center">
                <Text className="text-ink-secondary text-base text-center leading-6">
                  {lista.length === 0
                    ? isAdmin
                      ? `Aún no hay opciones en el catálogo. Agrégala arriba.`
                      : `El administrador aún no ha registrado opciones en este catálogo.`
                    : "No hay coincidencias con tu búsqueda."}
                </Text>
              </View>
            ) : (
              filtrados.map((item) => {
                const seleccionado =
                  valorActual.trim().toLowerCase() ===
                  item.nombre.trim().toLowerCase();
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      onSelect(item);
                      cerrarModal();
                    }}
                    accessibilityRole="button"
                    className={`p-4 mb-2.5 rounded-2xl border-2 flex-row items-center justify-between gap-2 active:opacity-80 ${
                      seleccionado
                        ? "bg-primary-soft border-primary"
                        : "bg-canvas border-border-strong"
                    }`}
                  >
                    <View className="flex-1 min-w-0">
                      {esAsociacion && item.siglas ? (
                        <View className="flex-row items-center gap-2 mb-1">
                          <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md">
                            <Text className="text-ink font-extrabold text-sm tracking-wider">
                              {item.siglas}
                            </Text>
                          </View>
                        </View>
                      ) : null}
                      <Text
                        className={`text-lg font-extrabold ${
                          seleccionado ? "text-primary" : "text-ink"
                        }`}
                      >
                        {item.nombre}
                      </Text>
                    </View>
                    {seleccionado && (
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={24}
                        color={LoftColors.primary}
                      />
                    )}
                  </Pressable>
                );
              })
            )}
            <View className="h-10" />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
