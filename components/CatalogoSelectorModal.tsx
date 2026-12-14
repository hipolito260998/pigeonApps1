import { LoftColors } from "@/constants/theme";
import { catalogoService } from "@/services/catalogoService";
import { useAuthStore } from "@/store/authStore";
import { useCatalogoStore } from "@/store/catalogoStore";
import { TipoCatalogo } from "@/types";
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
  onSelect: (valor: string) => void;
  onClose: () => void;
}

const LABELS: Record<
  TipoCatalogo,
  { titulo: string; singular: string; placeholder: string }
> = {
  razas: {
    titulo: "Elegir Raza",
    singular: "Raza",
    placeholder: "Buscar raza...",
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
  onClose,
}) => {
  const { isAdmin } = useAuthStore();
  const { razas, lineas, colores } = useCatalogoStore();
  const [busqueda, setBusqueda] = useState("");
  const [nuevoValor, setNuevoValor] = useState("");
  const [agregando, setAgregando] = useState(false);

  const lista = useMemo(() => {
    if (tipo === "razas") return razas;
    if (tipo === "lineas") return lineas;
    return colores;
  }, [tipo, razas, lineas, colores]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((item) => item.nombre.toLowerCase().includes(q));
  }, [lista, busqueda]);

  const info = LABELS[tipo];

  const handleAgregarRapido = async () => {
    const limpio = nuevoValor.trim();
    if (!limpio) return;

    const yaExiste = lista.find(
      (i) => i.nombre.trim().toLowerCase() === limpio.toLowerCase(),
    );
    if (yaExiste) {
      onSelect(yaExiste.nombre);
      setNuevoValor("");
      setBusqueda("");
      onClose();
      return;
    }

    setAgregando(true);
    try {
      await catalogoService.agregarItem(tipo, limpio);
      onSelect(limpio);
      setNuevoValor("");
      setBusqueda("");
      Toast.show({
        type: "success",
        text1: `${info.singular} agregada`,
        text2: `"${limpio}" quedó guardada en el catálogo`,
      });
      onClose();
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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/60">
        <View className="bg-surface rounded-t-3xl max-h-[85%] border-t-2 border-border-strong w-full max-w-2xl mx-auto overflow-hidden">
          {/* Cabecera */}
          <View className="px-4 py-3.5 border-b-2 border-border-strong flex-row justify-between items-center gap-2">
            <Text
              className="text-xl font-extrabold text-ink flex-1 min-w-0"
              numberOfLines={1}
            >
              {info.titulo}
            </Text>
            <Pressable
              onPress={() => {
                setBusqueda("");
                setNuevoValor("");
                onClose();
              }}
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
                className="flex-1 text-ink text-lg ml-2 py-2"
                placeholder={info.placeholder}
                placeholderTextColor={LoftColors.placeholder}
                value={busqueda}
                onChangeText={setBusqueda}
              />
              {busqueda.length > 0 && (
                <Pressable
                  onPress={() => setBusqueda("")}
                  className="bg-surface-muted p-1.5 rounded-lg"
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
                  disabled={agregando || !nuevoValor.trim()}
                  className={`min-h-[48px] px-3.5 rounded-xl flex-row items-center justify-center shrink-0 ${
                    nuevoValor.trim()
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
                        color={nuevoValor.trim() ? "#FFFFFF" : LoftColors.inkSecondary}
                      />
                      <Text
                        className={`font-bold text-base ml-1 ${
                          nuevoValor.trim() ? "text-white" : "text-ink-secondary"
                        }`}
                      >
                        Agregar
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          )}

          {/* Lista de Opciones */}
          <ScrollView className="p-4" keyboardShouldPersistTaps="handled">
            {filtrados.length === 0 ? (
              <View className="p-6 items-center">
                <Text className="text-ink-secondary text-base text-center leading-6">
                  {lista.length === 0
                    ? isAdmin
                      ? `Aún no hay ${info.singular.toLowerCase()}s en el catálogo. Agrégala arriba.`
                      : `El administrador aún no ha registrado ${info.singular.toLowerCase()}s en el catálogo.`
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
                      onSelect(item.nombre);
                      setBusqueda("");
                      onClose();
                    }}
                    accessibilityRole="button"
                    className={`p-4 mb-2.5 rounded-2xl border-2 flex-row items-center justify-between active:opacity-80 ${
                      seleccionado
                        ? "bg-primary-soft border-primary"
                        : "bg-canvas border-border-strong"
                    }`}
                  >
                    <Text
                      className={`text-lg font-extrabold ${
                        seleccionado ? "text-primary" : "text-ink"
                      }`}
                    >
                      {item.nombre}
                    </Text>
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
