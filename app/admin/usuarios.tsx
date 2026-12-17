import { BarraInferiorNav } from "@/components/BarraInferiorNav";
import { LoftColors } from "@/constants/theme";
import { usuarioService } from "@/services/usuarioService";
import { useAuthStore } from "@/store/authStore";
import { RolUsuario, UsuarioResumen } from "@/types";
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

type FiltroRol = "todos" | "admin" | "usuario";

const badgeRol = (rol: RolUsuario) => {
  switch (rol) {
    case "master":
      return {
        label: "Master",
        bg: "bg-primary-soft border-emerald-400",
        text: "text-primary",
        icon: "shield-star-outline" as const,
      };
    case "admin":
      return {
        label: "Admin",
        bg: "bg-accent-soft border-amber-400",
        text: "text-accent",
        icon: "shield-crown-outline" as const,
      };
    default:
      return {
        label: "Usuario",
        bg: "bg-surface-muted border-border-strong",
        text: "text-ink-secondary",
        icon: "account-outline" as const,
      };
  }
};

export default function MasterUsuariosScreen() {
  const { user, isMaster } = useAuthStore();
  const [usuarios, setUsuarios] = useState<UsuarioResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorPermiso, setErrorPermiso] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState<FiltroRol>("todos");
  const [actualizandoUid, setActualizandoUid] = useState<string | null>(null);
  const [usuarioAEliminar, setUsuarioAEliminar] =
    useState<UsuarioResumen | null>(null);

  useEffect(() => {
    if (!isMaster) {
      setCargando(false);
      return;
    }

    setCargando(true);
    setErrorPermiso(false);

    const unsubscribe = usuarioService.escucharUsuarios(
      (lista) => {
        setUsuarios(lista);
        setCargando(false);
      },
      () => {
        setErrorPermiso(true);
        setCargando(false);
      },
    );

    return () => unsubscribe();
  }, [isMaster]);

  const usuariosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return usuarios.filter((u) => {
      if (filtroRol === "admin" && u.role !== "admin" && u.role !== "master") {
        return false;
      }
      if (filtroRol === "usuario" && u.role !== "usuario") {
        return false;
      }
      if (!q) return true;
      return (
        u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    });
  }, [usuarios, busqueda, filtroRol]);

  const totalAdmins = usuarios.filter(
    (u) => u.role === "admin" || u.role === "master",
  ).length;
  const totalUsuarios = usuarios.filter((u) => u.role === "usuario").length;

  const handleCambiarRol = async (
    objetivo: UsuarioResumen,
    nuevoRol: RolUsuario,
  ) => {
    if (objetivo.id === user?.uid) return;
    if (objetivo.role === nuevoRol) return;

    setActualizandoUid(objetivo.id);
    try {
      await usuarioService.cambiarRol(objetivo.id, nuevoRol);
      Toast.show({
        type: "success",
        text1: "Rol actualizado",
        text2: `${objetivo.nombre} ahora es ${nuevoRol === "admin" ? "Administrador" : "Usuario"}`,
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Sin permisos en Firebase",
        text2: "Revisa que las reglas de /users estén publicadas en Firebase",
      });
    } finally {
      setActualizandoUid(null);
    }
  };

  const handleToggleBloqueo = async (objetivo: UsuarioResumen) => {
    if (objetivo.id === user?.uid) return;
    const nuevoEstado = !objetivo.bloqueado;

    setActualizandoUid(objetivo.id);
    try {
      await usuarioService.cambiarBloqueo(objetivo.id, nuevoEstado);
      Toast.show({
        type: "success",
        text1: nuevoEstado ? "Usuario bloqueado" : "Usuario reactivado",
        text2: nuevoEstado
          ? `${objetivo.nombre} ya no podrá entrar a la app`
          : `${objetivo.nombre} puede volver a iniciar sesión`,
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Sin permisos en Firebase",
        text2: "Actualiza las reglas de Firebase para bloquear usuarios",
      });
    } finally {
      setActualizandoUid(null);
    }
  };

  const confirmarEliminacionUsuario = async () => {
    if (!usuarioAEliminar || usuarioAEliminar.id === user?.uid) return;
    setActualizandoUid(usuarioAEliminar.id);
    try {
      await usuarioService.eliminarDatosUsuario(usuarioAEliminar.id);
      Toast.show({
        type: "success",
        text1: "Registro eliminado",
        text2: `Se borraron los datos de ${usuarioAEliminar.nombre}`,
      });
      setUsuarioAEliminar(null);
    } catch {
      Toast.show({
        type: "error",
        text1: "Sin permisos en Firebase",
        text2: "Actualiza las reglas de Firebase para eliminar registros",
      });
    } finally {
      setActualizandoUid(null);
    }
  };

  if (!isMaster) {
    return (
      <View className="flex-1 bg-canvas">
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-surface rounded-3xl p-7 border-2 border-border-strong max-w-md w-full items-center shadow-sm">
            <View className="bg-primary-soft w-16 h-16 rounded-full items-center justify-center mb-4 border border-emerald-300">
              <MaterialCommunityIcons
                name="shield-lock-outline"
                size={34}
                color={LoftColors.primary}
              />
            </View>
            <Text className="text-2xl font-extrabold text-ink text-center mb-2">
              Acceso Solo Master
            </Text>
            <Text className="text-base text-ink-secondary text-center leading-6 mb-5">
              Solo la cuenta Master puede ver la lista de usuarios y asignar
              roles de Administrador.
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
        {/* Modal de Confirmación para Eliminar Datos de Usuario */}
      <Modal
        visible={Boolean(usuarioAEliminar)}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setUsuarioAEliminar(null)}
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
              ¿Eliminar datos de {usuarioAEliminar?.nombre}?
            </Text>
            <Text className="text-ink-secondary text-base text-center leading-6 mb-6">
              Se borrarán su perfil, sus{" "}
              <Text className="font-bold text-ink">
                {usuarioAEliminar?.totalPalomas || 0} palomas
              </Text>{" "}
              y sus parejas de la base de datos. Si solo quieres impedirle
              entrar, usa <Text className="font-bold text-ink">Bloquear</Text>.
            </Text>

            <View className="flex-row gap-3 w-full">
              <Pressable
                onPress={() => setUsuarioAEliminar(null)}
                className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-ink font-bold text-lg">Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={confirmarEliminacionUsuario}
                className="flex-1 bg-danger min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-white font-bold text-lg">
                  Sí, eliminar
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <BarraInferiorNav seccionActiva="perfil" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-canvas">
      {/* Cabecera */}
      <View className="bg-surface border-b-2 border-border-strong px-4 pt-4 pb-4">
        <View className="w-full max-w-3xl mx-auto">
          <View className="flex-row items-center mb-2.5">
            <View className="bg-primary-soft px-3 py-1 rounded-full border border-emerald-400 flex-row items-center">
              <MaterialCommunityIcons
                name="shield-star-outline"
                size={18}
                color={LoftColors.primary}
              />
              <Text className="text-primary font-extrabold text-sm ml-1.5 uppercase tracking-wider">
                Control Master de Roles
              </Text>
            </View>
          </View>

          <Text className="text-base text-ink-secondary mb-3.5 leading-6">
            Asigna quién puede ser <Text className="font-bold text-ink">Admin</Text>{" "}
            (para agregar o borrar asociaciones, líneas y colores) y quién es{" "}
            <Text className="font-bold text-ink">Usuario</Text> normal.
          </Text>

          {/* Buscador */}
          <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[50px] mb-3">
            <MaterialCommunityIcons
              name="magnify"
              size={22}
              color={LoftColors.inkSecondary}
            />
            <TextInput
              className="flex-1 min-w-0 text-ink text-base ml-2 py-2"
              placeholder="Buscar por nombre o correo..."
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

          {/* Filtros */}
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setFiltroRol("todos")}
              className={`flex-1 min-h-[46px] px-2 py-2 rounded-xl border-2 items-center justify-center ${
                filtroRol === "todos"
                  ? "bg-primary border-primary-dark"
                  : "bg-canvas border-border-strong"
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  filtroRol === "todos" ? "text-white" : "text-ink"
                }`}
                numberOfLines={1}
              >
                Todos ({usuarios.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFiltroRol("admin")}
              className={`flex-1 min-h-[46px] px-2 py-2 rounded-xl border-2 items-center justify-center ${
                filtroRol === "admin"
                  ? "bg-accent border-amber-800"
                  : "bg-accent-soft border-amber-300"
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  filtroRol === "admin" ? "text-white" : "text-accent"
                }`}
                numberOfLines={1}
              >
                Admins ({totalAdmins})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFiltroRol("usuario")}
              className={`flex-1 min-h-[46px] px-2 py-2 rounded-xl border-2 items-center justify-center ${
                filtroRol === "usuario"
                  ? "bg-primary border-primary-dark"
                  : "bg-canvas border-border-strong"
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  filtroRol === "usuario" ? "text-white" : "text-ink"
                }`}
                numberOfLines={1}
              >
                Usuarios ({totalUsuarios})
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Lista de Usuarios */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 32,
        }}
      >
        <View className="w-full max-w-3xl mx-auto">
          {cargando ? (
            <View className="py-12 items-center">
              <ActivityIndicator size="large" color={LoftColors.primary} />
              <Text className="text-ink font-bold text-lg mt-3">
                Cargando usuarios...
              </Text>
            </View>
          ) : errorPermiso ? (
            <View className="bg-danger-soft border-2 border-red-300 rounded-3xl p-6 items-center">
              <MaterialCommunityIcons
                name="shield-alert-outline"
                size={40}
                color={LoftColors.danger}
              />
              <Text className="text-xl font-extrabold text-danger mt-2 text-center">
                Faltan las reglas de Firebase
              </Text>
              <Text className="text-base text-ink text-center mt-2 leading-6">
                Publica las reglas de Realtime Database para que tu cuenta
                Master pueda leer la lista de usuarios y cambiar roles.
              </Text>
            </View>
          ) : usuariosFiltrados.length === 0 ? (
            <View className="bg-surface p-6 rounded-2xl border-2 border-border-strong items-center">
              <Text className="text-base text-ink-secondary text-center">
                No se encontraron usuarios con ese filtro.
              </Text>
            </View>
          ) : (
            <View className="gap-3.5">
              {usuariosFiltrados.map((item) => {
                const esMiCuenta = item.id === user?.uid;
                const badge = badgeRol(item.role);
                const cargandoEste = actualizandoUid === item.id;

                return (
                  <View
                    key={item.id}
                    className="bg-surface p-4 rounded-2xl border-2 border-border-strong shadow-sm"
                  >
                    <View className="flex-row items-start justify-between gap-2 mb-3">
                      <View className="flex-1 min-w-0 pr-1">
                        <Text
                          className="text-lg font-extrabold text-ink leading-6"
                          numberOfLines={2}
                        >
                          {item.nombre}
                        </Text>
                        <Text
                          className="text-sm text-ink-secondary mt-0.5 leading-5"
                          numberOfLines={2}
                        >
                          {item.email}
                        </Text>
                        <Text className="text-sm font-bold text-ink-secondary mt-1">
                          {item.totalPalomas}{" "}
                          {item.totalPalomas === 1
                            ? "paloma registrada"
                            : "palomas registradas"}
                        </Text>
                      </View>

                      <View className="items-end gap-1.5 shrink-0">
                        <View
                          className={`px-3 py-1 rounded-full border flex-row items-center ${badge.bg}`}
                        >
                          <MaterialCommunityIcons
                            name={badge.icon}
                            size={16}
                            color={
                              item.role === "master"
                                ? LoftColors.primary
                                : item.role === "admin"
                                  ? LoftColors.accent
                                  : LoftColors.inkSecondary
                            }
                          />
                          <Text
                            className={`text-sm font-extrabold ml-1 ${badge.text}`}
                          >
                            {badge.label}
                          </Text>
                        </View>

                        {item.bloqueado && (
                          <View className="bg-danger-soft border border-red-300 px-3 py-0.5 rounded-full flex-row items-center">
                            <MaterialCommunityIcons
                              name="account-cancel-outline"
                              size={14}
                              color={LoftColors.danger}
                            />
                            <Text className="text-danger text-xs font-extrabold ml-1">
                              Bloqueado
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>

                    {esMiCuenta ? (
                      <View className="bg-primary-soft px-4 py-2.5 rounded-xl border border-emerald-300 flex-row items-center">
                        <MaterialCommunityIcons
                          name="lock-outline"
                          size={18}
                          color={LoftColors.primary}
                        />
                        <Text className="text-primary font-bold text-sm ml-2">
                          Tu cuenta Master (protegida)
                        </Text>
                      </View>
                    ) : (
                      <View className="pt-2.5 border-t border-border-strong gap-2.5">
                        {/* Fila 1: Rol (Usuario / Admin) */}
                        <View className="flex-row gap-2.5">
                          <Pressable
                            onPress={() => handleCambiarRol(item, "usuario")}
                            disabled={cargandoEste}
                            accessibilityRole="radio"
                            accessibilityState={{
                              checked: item.role === "usuario",
                            }}
                            className={`flex-1 min-h-[48px] px-3 py-2.5 rounded-xl border-2 flex-row items-center justify-center ${
                              item.role === "usuario"
                                ? "bg-ink border-ink"
                                : "bg-canvas border-border-strong active:opacity-80"
                            }`}
                          >
                            <MaterialCommunityIcons
                              name="account-outline"
                              size={20}
                              color={
                                item.role === "usuario"
                                  ? "#FFFFFF"
                                  : LoftColors.ink
                              }
                            />
                            <Text
                              className={`text-base font-bold ml-1.5 ${
                                item.role === "usuario"
                                  ? "text-white"
                                  : "text-ink"
                              }`}
                            >
                              Usuario
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => handleCambiarRol(item, "admin")}
                            disabled={cargandoEste}
                            accessibilityRole="radio"
                            accessibilityState={{
                              checked: item.role === "admin",
                            }}
                            className={`flex-1 min-h-[48px] px-3 py-2.5 rounded-xl border-2 flex-row items-center justify-center ${
                              item.role === "admin"
                                ? "bg-accent border-amber-800"
                                : "bg-accent-soft border-amber-300 active:opacity-80"
                            }`}
                          >
                            {cargandoEste ? (
                              <ActivityIndicator
                                size="small"
                                color={LoftColors.accent}
                              />
                            ) : (
                              <>
                                <MaterialCommunityIcons
                                  name="shield-crown-outline"
                                  size={20}
                                  color={
                                    item.role === "admin"
                                      ? "#FFFFFF"
                                      : LoftColors.accent
                                  }
                                />
                                <Text
                                  className={`text-base font-bold ml-1.5 ${
                                    item.role === "admin"
                                      ? "text-white"
                                      : "text-accent"
                                  }`}
                                >
                                  Admin
                                </Text>
                              </>
                            )}
                          </Pressable>
                        </View>

                        {/* Fila 2: Bloquear/Reactivar y Eliminar registro */}
                        <View className="flex-row gap-2.5">
                          <Pressable
                            onPress={() => handleToggleBloqueo(item)}
                            disabled={cargandoEste}
                            accessibilityRole="button"
                            className={`flex-1 min-h-[46px] px-3 py-2 rounded-xl border-2 flex-row items-center justify-center active:opacity-80 ${
                              item.bloqueado
                                ? "bg-primary-soft border-emerald-400"
                                : "bg-surface-muted border-border-strong"
                            }`}
                          >
                            <MaterialCommunityIcons
                              name={
                                item.bloqueado
                                  ? "account-check-outline"
                                  : "account-cancel-outline"
                              }
                              size={19}
                              color={
                                item.bloqueado
                                  ? LoftColors.primary
                                  : LoftColors.ink
                              }
                            />
                            <Text
                              className={`text-sm font-bold ml-1.5 ${
                                item.bloqueado ? "text-primary" : "text-ink"
                              }`}
                              numberOfLines={1}
                            >
                              {item.bloqueado ? "Reactivar" : "Bloquear"}
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => setUsuarioAEliminar(item)}
                            disabled={cargandoEste}
                            accessibilityRole="button"
                            className="flex-1 bg-danger-soft border-2 border-red-300 min-h-[46px] px-3 py-2 rounded-xl flex-row items-center justify-center active:opacity-80"
                          >
                            <MaterialCommunityIcons
                              name="trash-can-outline"
                              size={19}
                              color={LoftColors.danger}
                            />
                            <Text
                              className="text-danger text-sm font-bold ml-1.5"
                              numberOfLines={1}
                            >
                              Eliminar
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

      {/* Modal de Confirmación para Eliminar Datos de Usuario */}
      <Modal
        visible={Boolean(usuarioAEliminar)}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setUsuarioAEliminar(null)}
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
              ¿Eliminar datos de {usuarioAEliminar?.nombre}?
            </Text>
            <Text className="text-ink-secondary text-base text-center leading-6 mb-6">
              Se borrarán su perfil, sus{" "}
              <Text className="font-bold text-ink">
                {usuarioAEliminar?.totalPalomas || 0} palomas
              </Text>{" "}
              y sus parejas de la base de datos. Si solo quieres impedirle
              entrar, usa <Text className="font-bold text-ink">Bloquear</Text>.
            </Text>

            <View className="flex-row gap-3 w-full">
              <Pressable
                onPress={() => setUsuarioAEliminar(null)}
                className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-ink font-bold text-lg">Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={confirmarEliminacionUsuario}
                className="flex-1 bg-danger min-h-[54px] rounded-xl justify-center items-center"
              >
                <Text className="text-white font-bold text-lg">
                  Sí, eliminar
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <BarraInferiorNav seccionActiva="perfil" />
    </View>
  );
}
