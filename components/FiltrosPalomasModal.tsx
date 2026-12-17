import { LoftColors } from "@/constants/theme";
import { Paloma } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import React, { useMemo } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

export interface FiltrosPaloma {
  sexo: "todos" | "macho" | "hembra";
  estado:
    | "todos"
    | "activa"
    | "vendida"
    | "prestada"
    | "extraviada"
    | "retirada"
    | "fallecida";
  anio: string;
  asociacion: string;
  linea: string;
  color: string;
}

export const FILTROS_INICIALES: FiltrosPaloma = {
  sexo: "todos",
  estado: "todos",
  anio: "",
  asociacion: "",
  linea: "",
  color: "",
};

export const obtenerAnioPaloma = (p: Paloma): string => {
  if (p.anio && String(p.anio).trim()) return String(p.anio).trim();
  if (!p.fechaNacimiento) return "";
  const d = new Date(p.fechaNacimiento);
  return Number.isNaN(d.getTime()) ? "" : String(d.getFullYear());
};

export const filtrarPalomas = (
  palomas: Paloma[],
  filtros: FiltrosPaloma,
  busqueda: string,
): Paloma[] => {
  const termino = busqueda.trim().toLowerCase();

  return palomas.filter((p) => {
    if (filtros.sexo !== "todos" && p.sexo !== filtros.sexo) return false;
    if (filtros.estado !== "todos" && p.estado !== filtros.estado) return false;

    if (filtros.anio && obtenerAnioPaloma(p) !== filtros.anio) return false;

    if (
      filtros.asociacion &&
      (p.asociacion || "").trim().toLowerCase() !==
        filtros.asociacion.toLowerCase()
    ) {
      return false;
    }

    if (
      filtros.linea &&
      (p.linea || p.raza || "").trim().toLowerCase() !==
        filtros.linea.toLowerCase()
    ) {
      return false;
    }

    if (
      filtros.color &&
      (p.color || "").trim().toLowerCase() !== filtros.color.toLowerCase()
    ) {
      return false;
    }

    if (termino) {
      const anioStr = obtenerAnioPaloma(p);
      const coincide =
        p.nombre?.toLowerCase().includes(termino) ||
        p.anillo?.toLowerCase().includes(termino) ||
        p.asociacion?.toLowerCase().includes(termino) ||
        p.asociacionSiglas?.toLowerCase().includes(termino) ||
        anioStr.includes(termino) ||
        (p.linea || p.raza)?.toLowerCase().includes(termino) ||
        p.color?.toLowerCase().includes(termino);
      if (!coincide) return false;
    }

    return true;
  });
};

export const contarFiltrosActivos = (filtros: FiltrosPaloma): number => {
  let count = 0;
  if (filtros.sexo !== "todos") count++;
  if (filtros.estado !== "todos") count++;
  if (filtros.anio) count++;
  if (filtros.asociacion) count++;
  if (filtros.linea) count++;
  if (filtros.color) count++;
  return count;
};

interface FiltrosPalomasModalProps {
  visible: boolean;
  palomas: Paloma[];
  filtros: FiltrosPaloma;
  busqueda: string;
  onChangeFiltros: (nuevos: FiltrosPaloma) => void;
  onLimpiar: () => void;
  onClose: () => void;
}

const OPCIONES_ESTADO: {
  val: FiltrosPaloma["estado"];
  label: string;
}[] = [
  { val: "todos", label: "Todos" },
  { val: "activa", label: "Activa" },
  { val: "vendida", label: "Vendida" },
  { val: "prestada", label: "Prestada" },
  { val: "extraviada", label: "Extraviada" },
  { val: "retirada", label: "Retirada" },
  { val: "fallecida", label: "Fallecida" },
];

const extraerUnicos = (valores: (string | undefined)[]): string[] => {
  const mapa = new Map<string, string>();
  valores.forEach((v) => {
    const limpio = (v || "").trim();
    if (!limpio) return;
    const clave = limpio.toLowerCase();
    if (!mapa.has(clave)) {
      mapa.set(clave, limpio);
    }
  });
  return Array.from(mapa.values()).sort((a, b) => a.localeCompare(b, "es"));
};

export const FiltrosPalomasModal: React.FC<FiltrosPalomasModalProps> = ({
  visible,
  palomas,
  filtros,
  busqueda,
  onChangeFiltros,
  onLimpiar,
  onClose,
}) => {
  const aniosDisponibles = useMemo(() => {
    const setAnios = new Set<string>();
    palomas.forEach((p) => {
      const a = obtenerAnioPaloma(p);
      if (a) setAnios.add(a);
    });
    return Array.from(setAnios).sort((a, b) => b.localeCompare(a));
  }, [palomas]);

  const asociacionesDisponibles = useMemo(
    () => extraerUnicos(palomas.map((p) => p.asociacion)),
    [palomas],
  );
  const lineasDisponibles = useMemo(
    () => extraerUnicos(palomas.map((p) => p.linea || p.raza)),
    [palomas],
  );
  const coloresDisponibles = useMemo(
    () => extraerUnicos(palomas.map((p) => p.color)),
    [palomas],
  );

  const totalCoincidencias = useMemo(
    () => filtrarPalomas(palomas, filtros, busqueda).length,
    [palomas, filtros, busqueda],
  );

  const renderChip = (
    label: string,
    activo: boolean,
    onPress: () => void,
    estiloActivo = "bg-primary border-primary-dark",
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      className={`min-h-[46px] px-4 py-2 rounded-xl border-2 justify-center active:opacity-80 ${
        activo ? estiloActivo : "bg-canvas border-border-strong"
      }`}
    >
      <Text
        className={`text-base font-bold ${activo ? "text-white" : "text-ink"}`}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/60">
        <View className="bg-surface rounded-t-3xl max-h-[88%] border-t-2 border-border-strong w-full max-w-3xl mx-auto overflow-hidden">
          {/* Cabecera */}
          <View className="px-4 py-3.5 border-b-2 border-border-strong flex-row items-center justify-between gap-2">
            <View className="flex-row items-center flex-1 min-w-0">
              <View className="bg-primary-soft p-2 rounded-xl mr-2.5 border border-emerald-300 shrink-0">
                <MaterialCommunityIcons
                  name="filter-variant"
                  size={22}
                  color={LoftColors.primary}
                />
              </View>
              <View className="flex-1 min-w-0">
                <Text
                  className="text-xl font-extrabold text-ink"
                  numberOfLines={1}
                >
                  Filtrar Palomas
                </Text>
                <Text
                  className="text-xs text-ink-secondary"
                  numberOfLines={1}
                >
                  Combina varios filtros a la vez
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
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

          {/* Secciones de Filtros */}
          <ScrollView
            contentContainerStyle={{ padding: 20, paddingBottom: 24 }}
          >
            {/* 1. Sexo */}
            <View className="mb-5">
              <Text className="text-base font-extrabold text-ink mb-2.5 uppercase tracking-wider">
                Sexo
              </Text>
              <View className="flex-row flex-wrap gap-2.5">
                {renderChip("Todos", filtros.sexo === "todos", () =>
                  onChangeFiltros({ ...filtros, sexo: "todos" }),
                )}
                {renderChip(
                  "Macho",
                  filtros.sexo === "macho",
                  () => onChangeFiltros({ ...filtros, sexo: "macho" }),
                  "bg-male-ink border-blue-900",
                )}
                {renderChip(
                  "Hembra",
                  filtros.sexo === "hembra",
                  () => onChangeFiltros({ ...filtros, sexo: "hembra" }),
                  "bg-female-ink border-pink-900",
                )}
              </View>
            </View>

            {/* 2. Estado */}
            <View className="mb-5">
              <Text className="text-base font-extrabold text-ink mb-2.5 uppercase tracking-wider">
                Estado
              </Text>
              <View className="flex-row flex-wrap gap-2.5">
                {OPCIONES_ESTADO.map((op) =>
                  renderChip(op.label, filtros.estado === op.val, () =>
                    onChangeFiltros({ ...filtros, estado: op.val }),
                  ),
                )}
              </View>
            </View>

            {/* 3. Año */}
            {aniosDisponibles.length > 0 && (
              <View className="mb-5">
                <Text className="text-base font-extrabold text-ink mb-2.5 uppercase tracking-wider">
                  Año
                </Text>
                <View className="flex-row flex-wrap gap-2.5">
                  {renderChip("Todos", filtros.anio === "", () =>
                    onChangeFiltros({ ...filtros, anio: "" }),
                  )}
                  {aniosDisponibles.map((anio) =>
                    renderChip(anio, filtros.anio === anio, () =>
                      onChangeFiltros({
                        ...filtros,
                        anio: filtros.anio === anio ? "" : anio,
                      }),
                    ),
                  )}
                </View>
              </View>
            )}

            {/* 4. Asociación */}
            {asociacionesDisponibles.length > 0 && (
              <View className="mb-5">
                <Text className="text-base font-extrabold text-ink mb-2.5 uppercase tracking-wider">
                  Asociación
                </Text>
                <View className="flex-row flex-wrap gap-2.5">
                  {renderChip("Todas", filtros.asociacion === "", () =>
                    onChangeFiltros({ ...filtros, asociacion: "" }),
                  )}
                  {asociacionesDisponibles.map((asoc) =>
                    renderChip(
                      asoc,
                      filtros.asociacion.toLowerCase() === asoc.toLowerCase(),
                      () =>
                        onChangeFiltros({
                          ...filtros,
                          asociacion:
                            filtros.asociacion.toLowerCase() ===
                            asoc.toLowerCase()
                              ? ""
                              : asoc,
                        }),
                    ),
                  )}
                </View>
              </View>
            )}

            {/* 5. Línea */}
            {lineasDisponibles.length > 0 && (
              <View className="mb-5">
                <Text className="text-base font-extrabold text-ink mb-2.5 uppercase tracking-wider">
                  Línea
                </Text>
                <View className="flex-row flex-wrap gap-2.5">
                  {renderChip("Todas", filtros.linea === "", () =>
                    onChangeFiltros({ ...filtros, linea: "" }),
                  )}
                  {lineasDisponibles.map((linea) =>
                    renderChip(
                      linea,
                      filtros.linea.toLowerCase() === linea.toLowerCase(),
                      () =>
                        onChangeFiltros({
                          ...filtros,
                          linea:
                            filtros.linea.toLowerCase() === linea.toLowerCase()
                              ? ""
                              : linea,
                        }),
                    ),
                  )}
                </View>
              </View>
            )}

            {/* 6. Color */}
            {coloresDisponibles.length > 0 && (
              <View className="mb-2">
                <Text className="text-base font-extrabold text-ink mb-2.5 uppercase tracking-wider">
                  Color / Plumaje
                </Text>
                <View className="flex-row flex-wrap gap-2.5">
                  {renderChip("Todos", filtros.color === "", () =>
                    onChangeFiltros({ ...filtros, color: "" }),
                  )}
                  {coloresDisponibles.map((color) =>
                    renderChip(
                      color,
                      filtros.color.toLowerCase() === color.toLowerCase(),
                      () =>
                        onChangeFiltros({
                          ...filtros,
                          color:
                            filtros.color.toLowerCase() === color.toLowerCase()
                              ? ""
                              : color,
                        }),
                    ),
                  )}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Barra Inferior del Modal */}
          <View className="px-4 py-3.5 bg-canvas border-t-2 border-border-strong flex-row gap-2.5">
            <Pressable
              onPress={onLimpiar}
              accessibilityRole="button"
              className="flex-1 bg-surface border-2 border-border-strong min-h-[52px] rounded-2xl justify-center items-center px-2 active:opacity-80"
            >
              <Text className="text-ink font-bold text-base">Limpiar</Text>
            </Pressable>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              className="flex-[1.6] bg-primary active:bg-primary-dark min-h-[52px] rounded-2xl flex-row justify-center items-center shadow-sm px-3"
            >
              <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" />
              <Text
                className="text-white font-extrabold text-base ml-1.5"
                numberOfLines={1}
              >
                Ver {totalCoincidencias}{" "}
                {totalCoincidencias === 1 ? "paloma" : "palomas"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};
