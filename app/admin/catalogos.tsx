import { BarraInferiorNav } from "@/components/BarraInferiorNav";
import { LoftColors } from "@/constants/theme";
import { catalogoService } from "@/services/catalogoService";
import { useAuthStore } from "@/store/authStore";
import { useCatalogoStore } from "@/store/catalogoStore";
import { CatalogoItem, TipoCatalogo } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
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

const CONFIG_TABS: {
  tipo: TipoCatalogo;
  titulo: string;
  singular: string;
  placeholder: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
}[] = [
  {
    tipo: "asociaciones",
    titulo: "Asociaciones",
    singular: "Asociación",
    placeholder: "Ej: Federación Colombófila Mexicana",
    icon: "shield-account-outline",
  },
  {
    tipo: "lineas",
    titulo: "Líneas",
    singular: "Línea",
    placeholder: "Ej: Janssen, Van Loon, Bricoux...",
    icon: "family-tree",
  },
  {
    tipo: "colores",
    titulo: "Colores",
    singular: "Color",
    placeholder: "Ej: Azul barrado, Rodado claro...",
    icon: "palette-outline",
  },
];

export default function AdminCatalogosScreen() {
  const { isAdmin } = useAuthStore();
  const { asociaciones, lineas, colores } = useCatalogoStore();

  const [tabActiva, setTabActiva] = useState<TipoCatalogo>("asociaciones");
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevasSiglas, setNuevasSiglas] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Edición inline
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editandoTexto, setEditandoTexto] = useState("");
  const [editandoSiglas, setEditandoSiglas] = useState("");

  // Modal de confirmación de borrado
  const [itemAEliminar, setItemAEliminar] = useState<CatalogoItem | null>(null);

  const listaActual = useMemo(() => {
    if (tabActiva === "asociaciones") return asociaciones;
    if (tabActiva === "lineas") return lineas;
    return colores;
  }, [tabActiva, asociaciones, lineas, colores]);

  const tabInfo =
    CONFIG_TABS.find((t) => t.tipo === tabActiva) || CONFIG_TABS[0];
  const esAsociacion = tabActiva === "asociaciones";

  if (!isAdmin) {
    return (
      <View className="flex-1 bg-canvas">
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-surface rounded-3xl p-7 border-2 border-border-strong max-w-md w-full items-center shadow-sm">
            <View className="bg-accent-soft w-16 h-16 rounded-full items-center justify-center mb-4 border border-amber-300">
              <MaterialCommunityIcons
                name="shield-lock-outline"
                size={34}
                color={LoftColors.accent}
              />
            </View>
            <Text className="text-2xl font-extrabold text-ink text-center mb-2">
              Acceso de Administrador
            </Text>
            <Text className="text-base text-ink-secondary text-center leading-6 mb-5">
              Solo el administrador del palomar puede agregar, editar o borrar
              las listas de asociaciones, líneas y colores.
            </Text>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              className="bg-primary min-h-[52px] px-6 py-3 rounded-2xl w-full items-center justify-center"
            >
              <Text className="text-white font-bold text-lg">Volver</Text>
            </Pressable>
          </View>
        </View>
        <BarraInferiorNav seccionActiva="perfil" />
      </View>
    );
  }

  const handleAgregar = async () => {
    const limpio = nuevoNombre.trim();
    const siglasLimpias = nuevasSiglas.trim().toUpperCase();

    if (!limpio) {
      Toast.show({
        type: "error",
        text1: "Campo vacío",
        text2: `Escribe el nombre de la ${tabInfo.singular.toLowerCase()}`,
      });
      return;
    }

    if (esAsociacion && !siglasLimpias) {
      Toast.show({
        type: "error",
        text1: "Faltan las siglas",
        text2: "Escribe las siglas de la asociación (Ej: FCM, ACJ)",
      });
      return;
    }

    const existe = listaActual.some(
      (item) =>
        item.nombre.trim().toLowerCase() === limpio.toLowerCase() ||
        (esAsociacion &&
          item.siglas?.trim().toUpperCase() === siglasLimpias),
    );
    if (existe) {
      Toast.show({
        type: "error",
        text1: "Ya existe",
        text2: esAsociacion
          ? "Ya existe una asociación con ese nombre o esas siglas"
          : `"${limpio}" ya está en la lista de ${tabInfo.titulo}`,
      });
      return;
    }

    setGuardando(true);
    try {
      await catalogoService.agregarItem(
        tabActiva,
        limpio,
        esAsociacion ? siglasLimpias : undefined,
      );
      setNuevoNombre("");
      setNuevasSiglas("");
      Toast.show({
        type: "success",
        text1: `${tabInfo.singular} agregada`,
        text2: esAsociacion
          ? `${siglasLimpias} — ${limpio}`
          : `Ahora todos pueden elegir "${limpio}"`,
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo guardar en Firebase",
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleGuardarEdicion = async () => {
    if (!editandoId) return;
    const limpio = editandoTexto.trim();
    const siglasLimpias = editandoSiglas.trim().toUpperCase();

    if (!limpio) {
      Toast.show({
        type: "error",
        text1: "Nombre vacío",
        text2: "Escribe un nombre válido",
      });
      return;
    }

    if (esAsociacion && !siglasLimpias) {
      Toast.show({
        type: "error",
        text1: "Faltan las siglas",
        text2: "Escribe las siglas de la asociación",
      });
      return;
    }

    const duplicado = listaActual.some(
      (item) =>
        item.id !== editandoId &&
        (item.nombre.trim().toLowerCase() === limpio.toLowerCase() ||
          (esAsociacion &&
            item.siglas?.trim().toUpperCase() === siglasLimpias)),
    );
    if (duplicado) {
      Toast.show({
        type: "error",
        text1: "Ya existe",
        text2: esAsociacion
          ? "Otra asociación ya tiene ese nombre o siglas"
          : `"${limpio}" ya está registrado en esta lista`,
      });
      return;
    }

    setGuardando(true);
    try {
      await catalogoService.actualizarItem(
        tabActiva,
        editandoId,
        limpio,
        esAsociacion ? siglasLimpias : undefined,
      );
      setEditandoId(null);
      setEditandoTexto("");
      setEditandoSiglas("");
      Toast.show({
        type: "success",
        text1: "Actualizado",
        text2: esAsociacion ? `${siglasLimpias} — ${limpio}` : `Se guardó "${limpio}"`,
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo actualizar",
      });
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!itemAEliminar) return;
    setGuardando(true);
    try {
      await catalogoService.eliminarItem(tabActiva, itemAEliminar.id);
      Toast.show({
        type: "success",
        text1: "Eliminado",
        text2: `"${itemAEliminar.nombre}" se quitó del catálogo`,
      });
      setItemAEliminar(null);
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo eliminar",
      });
    } finally {
      setGuardando(false);
    }
  };

  const contarPorTipo = (tipo: TipoCatalogo) => {
    if (tipo === "asociaciones") return asociaciones.length;
    if (tipo === "lineas") return lineas.length;
    return colores.length;
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Cabecera + Pestañas de Catálogo */}
      <View className="bg-surface border-b-2 border-border-strong px-4 pt-4 pb-4">
        <View className="w-full max-w-3xl mx-auto">
          <View className="flex-row items-center mb-3">
            <View className="bg-accent-soft px-3 py-1 rounded-full border border-amber-400 flex-row items-center">
              <MaterialCommunityIcons
                name="shield-crown-outline"
                size={18}
                color={LoftColors.accent}
              />
              <Text className="text-accent font-extrabold text-sm ml-1.5 uppercase tracking-wider">
                Panel de Administrador
              </Text>
            </View>
          </View>

          <Text className="text-base text-ink-secondary mb-3.5 leading-6">
            Administra las <Text className="font-bold text-ink">Asociaciones</Text>{" "}
            (con sus siglas para los anillos),{" "}
            <Text className="font-bold text-ink">Líneas</Text> y{" "}
            <Text className="font-bold text-ink">Colores</Text> oficiales.
          </Text>

          {/* 3 Pestañas Grandes */}
          <View className="flex-row gap-2">
            {CONFIG_TABS.map((t) => {
              const activa = tabActiva === t.tipo;
              const total = contarPorTipo(t.tipo);
              return (
                <Pressable
                  key={t.tipo}
                  onPress={() => {
                    setTabActiva(t.tipo);
                    setNuevoNombre("");
                    setNuevasSiglas("");
                    setEditandoId(null);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activa }}
                  className={`flex-1 min-h-[54px] px-1 py-2 rounded-xl border-2 items-center justify-center ${
                    activa
                      ? "bg-primary border-primary-dark"
                      : "bg-canvas border-border-strong"
                  }`}
                >
                  <View className="flex-row items-center">
                    <MaterialCommunityIcons
                      name={t.icon}
                      size={15}
                      color={activa ? "#FFFFFF" : LoftColors.inkSecondary}
                    />
                    <Text
                      className={`text-xs font-extrabold ml-1 ${
                        activa ? "text-white" : "text-ink"
                      }`}
                      numberOfLines={1}
                    >
                      {t.titulo}
                    </Text>
                  </View>
                  <Text
                    className={`text-xs font-bold mt-0.5 ${
                      activa ? "text-emerald-100" : "text-ink-secondary"
                    }`}
                  >
                    ({total})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Contenido */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-3xl mx-auto">
          {/* Caja para Agregar Nuevo */}
          <View className="bg-surface p-4 rounded-2xl border-2 border-border-strong mb-5 shadow-sm">
            <Text className="text-lg font-extrabold text-ink mb-2.5">
              Agregar nueva {tabInfo.singular}
            </Text>
            <View className="gap-2.5">
              {esAsociacion ? (
                <>
                  <View>
                    <Text className="text-sm font-bold text-ink mb-1">
                      Nombre de la Asociación *
                    </Text>
                    <TextInput
                      className="w-full bg-canvas px-4 py-3.5 min-h-[52px] rounded-xl border-2 border-border-strong text-ink text-base"
                      placeholder={tabInfo.placeholder}
                      placeholderTextColor={LoftColors.placeholder}
                      value={nuevoNombre}
                      onChangeText={setNuevoNombre}
                      editable={!guardando}
                    />
                  </View>
                  <View>
                    <Text className="text-sm font-bold text-ink mb-1">
                      Siglas para el Anillo *
                    </Text>
                    <TextInput
                      className="w-full bg-canvas px-4 py-3.5 min-h-[52px] rounded-xl border-2 border-border-strong text-ink text-base font-extrabold"
                      placeholder="Ej: FCM, ACJ, CCG"
                      placeholderTextColor={LoftColors.placeholder}
                      value={nuevasSiglas}
                      onChangeText={(txt) =>
                        setNuevasSiglas(txt.replace(/\s+/g, "").toUpperCase())
                      }
                      autoCapitalize="characters"
                      maxLength={12}
                      editable={!guardando}
                      onSubmitEditing={handleAgregar}
                      returnKeyType="done"
                    />
                    {nuevasSiglas.trim().length > 0 && (
                      <Text className="text-xs font-bold text-primary mt-1">
                        Así aparecerá el prefijo en el anillo:{" "}
                        {nuevasSiglas.trim().toUpperCase()}-...
                      </Text>
                    )}
                  </View>
                </>
              ) : (
                <TextInput
                  className="w-full bg-canvas px-4 py-3.5 min-h-[52px] rounded-xl border-2 border-border-strong text-ink text-base"
                  placeholder={tabInfo.placeholder}
                  placeholderTextColor={LoftColors.placeholder}
                  value={nuevoNombre}
                  onChangeText={setNuevoNombre}
                  editable={!guardando}
                  onSubmitEditing={handleAgregar}
                  returnKeyType="done"
                />
              )}

              <Pressable
                onPress={handleAgregar}
                disabled={guardando}
                accessibilityRole="button"
                accessibilityLabel={`Agregar ${tabInfo.singular}`}
                className="bg-primary active:bg-primary-dark min-h-[50px] px-5 rounded-xl flex-row items-center justify-center shadow-sm"
              >
                {guardando ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="plus"
                      size={22}
                      color="#FFFFFF"
                    />
                    <Text className="text-white font-extrabold text-base ml-1.5">
                      Agregar {tabInfo.singular}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>

          {/* Lista de Opciones Registradas */}
          <Text className="text-lg font-extrabold text-ink mb-3 px-1">
            {tabInfo.titulo} disponibles ({listaActual.length})
          </Text>

          {listaActual.length === 0 ? (
            <View className="bg-surface p-6 rounded-2xl border-2 border-border-strong items-center">
              <Text className="text-base text-ink-secondary text-center leading-6 mb-4">
                Todavía no hay {tabInfo.titulo.toLowerCase()} en el catálogo.
                Agrega una arriba o carga las opciones base con un toque.
              </Text>
              <Pressable
                onPress={async () => {
                  setGuardando(true);
                  try {
                    await catalogoService.inicializarSiVacios(tabActiva);
                    Toast.show({
                      type: "success",
                      text1: "Catálogo base cargado",
                      text2: `Ya puedes editar o agregar más ${tabInfo.titulo.toLowerCase()}`,
                    });
                  } catch {
                    Toast.show({
                      type: "error",
                      text1: "Permiso denegado en Firebase",
                      text2:
                        "Verifica las reglas de /catalogos en Firebase Realtime Database",
                    });
                  } finally {
                    setGuardando(false);
                  }
                }}
                disabled={guardando}
                accessibilityRole="button"
                className="bg-primary-soft border-2 border-emerald-400 min-h-[50px] px-5 py-3 rounded-xl flex-row items-center"
              >
                <MaterialCommunityIcons
                  name="database-import-outline"
                  size={22}
                  color={LoftColors.primary}
                />
                <Text className="text-primary font-extrabold text-base ml-2">
                  Cargar {tabInfo.titulo.toLowerCase()} base
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="gap-2.5">
              {listaActual.map((item) => {
                const estaEditando = editandoId === item.id;

                return (
                  <View
                    key={item.id}
                    className="bg-surface p-4 rounded-2xl border-2 border-border-strong shadow-sm"
                  >
                    {estaEditando ? (
                      <View>
                        <TextInput
                          className="bg-canvas px-4 py-3 min-h-[52px] rounded-xl border-2 border-primary text-ink text-base mb-2.5"
                          value={editandoTexto}
                          onChangeText={setEditandoTexto}
                          placeholder={tabInfo.placeholder}
                          autoFocus
                          editable={!guardando}
                        />
                        {esAsociacion && (
                          <TextInput
                            className="bg-canvas px-4 py-3 min-h-[52px] rounded-xl border-2 border-primary text-ink text-base font-extrabold mb-3"
                            value={editandoSiglas}
                            onChangeText={(txt) =>
                              setEditandoSiglas(
                                txt.replace(/\s+/g, "").toUpperCase(),
                              )
                            }
                            placeholder="Siglas (Ej: FCM)"
                            autoCapitalize="characters"
                            maxLength={12}
                            editable={!guardando}
                          />
                        )}
                        <View className="flex-row gap-2.5">
                          <Pressable
                            onPress={() => {
                              setEditandoId(null);
                              setEditandoTexto("");
                              setEditandoSiglas("");
                            }}
                            disabled={guardando}
                            className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[48px] rounded-xl justify-center items-center"
                          >
                            <Text className="text-ink font-bold text-base">
                              Cancelar
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={handleGuardarEdicion}
                            disabled={guardando}
                            className="flex-1 bg-primary min-h-[48px] rounded-xl flex-row justify-center items-center"
                          >
                            <MaterialCommunityIcons
                              name="check"
                              size={20}
                              color="#FFFFFF"
                            />
                            <Text className="text-white font-bold text-base ml-1">
                              Guardar
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    ) : (
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="flex-1 min-w-0 pr-1">
                          {esAsociacion && item.siglas ? (
                            <View className="flex-row items-center flex-wrap gap-2 mb-1">
                              <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md">
                                <Text className="text-ink font-extrabold text-sm tracking-wider">
                                  {item.siglas}
                                </Text>
                              </View>
                            </View>
                          ) : null}
                          <Text
                            className="text-lg font-extrabold text-ink leading-6"
                            numberOfLines={2}
                          >
                            {item.nombre}
                          </Text>
                        </View>

                        <View className="flex-row items-center gap-1.5 shrink-0">
                          <Pressable
                            onPress={() => {
                              setEditandoId(item.id);
                              setEditandoTexto(item.nombre);
                              setEditandoSiglas(item.siglas || "");
                            }}
                            accessibilityRole="button"
                            accessibilityLabel={`Editar ${item.nombre}`}
                            className="bg-surface-muted border border-border-strong min-h-[42px] px-3 py-2 rounded-xl flex-row items-center active:opacity-80"
                          >
                            <MaterialCommunityIcons
                              name="pencil-outline"
                              size={16}
                              color={LoftColors.ink}
                            />
                            <Text className="text-ink font-bold text-sm ml-1">
                              Editar
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => setItemAEliminar(item)}
                            accessibilityRole="button"
                            accessibilityLabel={`Eliminar ${item.nombre}`}
                            className="bg-danger-soft border border-red-300 min-h-[42px] px-3 py-2 rounded-xl flex-row items-center active:opacity-80"
                          >
                            <MaterialCommunityIcons
                              name="trash-can-outline"
                              size={16}
                              color={LoftColors.danger}
                            />
                            <Text className="text-danger font-bold text-sm ml-1">
                              Borrar
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal de Confirmación de Eliminación */}
      <Modal
        visible={Boolean(itemAEliminar)}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setItemAEliminar(null)}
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
              ¿Borrar "{itemAEliminar?.nombre}"?
            </Text>
            <Text className="text-ink-secondary text-lg text-center leading-6 mb-6">
              Se quitará de la lista para nuevos registros. Las palomas que ya
              tienen este dato lo conservarán sin problema.
            </Text>

            <View className="flex-row gap-3 w-full">
              <Pressable
                onPress={() => setItemAEliminar(null)}
                disabled={guardando}
                className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-ink font-bold text-lg">Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={confirmarEliminacion}
                disabled={guardando}
                className="flex-1 bg-danger min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-white font-bold text-lg">Sí, borrar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <BarraInferiorNav seccionActiva="perfil" />
    </View>
  );
}
