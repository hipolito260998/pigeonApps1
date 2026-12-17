import { storage } from "@/config/firebase";
import { LoftColors } from "@/constants/theme";
import { useAuthStore } from "@/store/authStore";
import { useCatalogoStore } from "@/store/catalogoStore";
import { usePalomaStore } from "@/store/palomaStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function PerfilScreen() {
  const { user, isAdmin, isMaster, cerrarSesion, actualizarPerfil } =
    useAuthStore();
  const { palomas } = usePalomaStore();
  const { asociaciones, lineas, colores } = useCatalogoStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editNombre, setEditNombre] = useState(user?.displayName || "");
  const [isUploading, setIsUploading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const confirmLogout = () => {
    setShowLogoutModal(false);

    // Esperar a que la animación del modal termine antes de desmontar las pantallas
    setTimeout(async () => {
      try {
        await cerrarSesion();
        router.replace("/auth/login");
      } catch (error) {
        console.error("Error detallado al cerrar sesión:", error);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "No se pudo cerrar sesión",
        });
      }
    }, 300);
  };

  const palomasActivas = palomas.filter((p) => p.estado === "activa").length;
  const totalMachos = palomas.filter((p) => p.sexo === "macho").length;
  const totalHembras = palomas.filter((p) => p.sexo === "hembra").length;

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadProfilePicture(result.assets[0].uri);
      }
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo seleccionar la imagen",
      });
    }
  };

  const uploadProfilePicture = async (uri: string) => {
    if (!user) return;
    setIsUploading(true);
    try {
      const response = await fetch(uri);
      const blob = await response.blob();

      const fileRef = ref(storage, `profiles/${user.uid}/avatar.jpg`);
      await uploadBytes(fileRef, blob);
      const downloadURL = await getDownloadURL(fileRef);

      await actualizarPerfil(undefined, downloadURL);
      Toast.show({
        type: "success",
        text1: "Foto actualizada",
        text2: "Tu foto de perfil se guardó correctamente",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Hubo un problema al subir la foto",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!editNombre.trim()) {
      Toast.show({
        type: "error",
        text1: "Nombre vacío",
        text2: "Por favor escribe tu nombre",
      });
      return;
    }

    setIsUploading(true);
    try {
      await actualizarPerfil(editNombre.trim(), undefined);
      setIsEditing(false);
      Toast.show({
        type: "success",
        text1: "Perfil guardado",
        text2: "Tu nombre se actualizó correctamente",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo actualizar el perfil",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 20,
          paddingBottom: 40,
        }}
      >
        <View className="w-full max-w-3xl mx-auto">
          <Text className="text-3xl font-extrabold text-ink mb-5">
            Mi Perfil de Criador
          </Text>

          {/* Tarjeta de Usuario */}
          <View className="bg-surface rounded-3xl p-6 border-2 border-border-strong shadow-sm items-center mb-6">
            <View className="relative mb-3">
              {user?.photoURL ? (
                <Image
                  source={{ uri: user.photoURL }}
                  className="w-28 h-28 rounded-full bg-surface-muted border-4 border-primary-soft"
                  accessibilityLabel="Foto de perfil del criador"
                />
              ) : (
                <View className="bg-primary-soft w-28 h-28 rounded-full justify-center items-center border-4 border-emerald-200">
                  <MaterialCommunityIcons
                    name="account"
                    size={56}
                    color={LoftColors.primary}
                  />
                </View>
              )}
              {isUploading && (
                <View className="absolute inset-0 bg-white/75 justify-center items-center rounded-full">
                  <ActivityIndicator size="large" color={LoftColors.primary} />
                </View>
              )}
            </View>

            <Pressable
              onPress={handlePickImage}
              disabled={isUploading}
              accessibilityRole="button"
              accessibilityLabel="Cambiar foto de perfil"
              className="flex-row items-center bg-surface-muted border-2 border-border-strong px-4 py-2.5 min-h-[46px] rounded-xl mb-5 active:opacity-80"
            >
              <MaterialCommunityIcons
                name="camera-outline"
                size={20}
                color={LoftColors.ink}
              />
              <Text className="text-ink font-bold text-base ml-2">
                Cambiar foto
              </Text>
            </Pressable>

            {isEditing ? (
              <View className="w-full">
                <Text className="text-base font-bold text-ink mb-2">
                  Tu Nombre
                </Text>
                <TextInput
                  className="w-full bg-canvas border-2 border-primary rounded-xl px-4 py-3.5 min-h-[54px] text-ink text-lg mb-3"
                  value={editNombre}
                  onChangeText={setEditNombre}
                  placeholder="Escribe tu nombre"
                  placeholderTextColor={LoftColors.placeholder}
                  autoCapitalize="words"
                />
                <View className="flex-row gap-3">
                  <Pressable
                    onPress={() => {
                      setEditNombre(user?.displayName || "");
                      setIsEditing(false);
                    }}
                    disabled={isUploading}
                    accessibilityRole="button"
                    className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[52px] rounded-xl justify-center items-center active:opacity-80"
                  >
                    <Text className="text-ink font-bold text-base">
                      Cancelar
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSaveProfile}
                    disabled={isUploading}
                    accessibilityRole="button"
                    className="flex-1 bg-primary active:bg-primary-dark min-h-[52px] rounded-xl flex-row justify-center items-center"
                  >
                    <MaterialCommunityIcons
                      name="check"
                      size={22}
                      color="#FFFFFF"
                    />
                    <Text className="text-white font-bold text-base ml-1.5">
                      Guardar
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View className="items-center w-full">
                <Text className="text-2xl font-extrabold text-ink text-center">
                  {user?.displayName || "Criador"}
                </Text>
                {(isMaster || isAdmin) && (
                  <View
                    className={`border px-3.5 py-1 rounded-full flex-row items-center mt-2 ${
                      isMaster
                        ? "bg-primary-soft border-emerald-400"
                        : "bg-accent-soft border-amber-400"
                    }`}
                  >
                    <MaterialCommunityIcons
                      name={
                        isMaster
                          ? "shield-star-outline"
                          : "shield-crown-outline"
                      }
                      size={18}
                      color={isMaster ? LoftColors.primary : LoftColors.accent}
                    />
                    <Text
                      className={`font-extrabold text-sm ml-1.5 uppercase tracking-wider ${
                        isMaster ? "text-primary" : "text-accent"
                      }`}
                    >
                      {isMaster ? "Master" : "Administrador"}
                    </Text>
                  </View>
                )}
                <Text className="text-ink-secondary text-base mt-1.5 mb-4 text-center">
                  {user?.email}
                </Text>
                <Pressable
                  onPress={() => {
                    setEditNombre(user?.displayName || "");
                    setIsEditing(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Editar nombre del criador"
                  className="flex-row items-center bg-primary-soft border-2 border-emerald-300 px-5 py-3 min-h-[48px] rounded-xl active:opacity-80"
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={20}
                    color={LoftColors.primary}
                  />
                  <Text className="text-primary font-bold text-base ml-2">
                    Editar mi nombre
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Estadísticas del Palomar */}
          <Text className="text-xl font-bold text-ink mb-3 px-1">
            Estadísticas del Palomar
          </Text>
          <View className="flex-row gap-3 mb-3">
            <View className="flex-1 bg-surface p-5 rounded-2xl border-2 border-border-strong items-center shadow-sm">
              <Text className="text-4xl font-extrabold text-ink">
                {palomas.length}
              </Text>
              <Text className="text-ink-secondary font-bold text-base mt-1 text-center">
                Palomas en total
              </Text>
            </View>
            <View className="flex-1 bg-primary-soft p-5 rounded-2xl border-2 border-emerald-300 items-center shadow-sm">
              <Text className="text-4xl font-extrabold text-primary">
                {palomasActivas}
              </Text>
              <Text className="text-primary font-bold text-base mt-1 text-center">
                Palomas activas
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3 mb-8">
            <View className="flex-1 bg-male-bg p-4 rounded-2xl border-2 border-blue-300 items-center">
              <Text className="text-3xl font-extrabold text-male-ink">
                {totalMachos}
              </Text>
              <Text className="text-male-ink font-bold text-base mt-0.5">
                Machos
              </Text>
            </View>
            <View className="flex-1 bg-female-bg p-4 rounded-2xl border-2 border-pink-300 items-center">
              <Text className="text-3xl font-extrabold text-female-ink">
                {totalHembras}
              </Text>
              <Text className="text-female-ink font-bold text-base mt-0.5">
                Hembras
              </Text>
            </View>
          </View>

          {/* Panel Exclusivo de Master / Administrador */}
          {(isMaster || isAdmin) && (
            <View className="mb-8 gap-3">
              <Text className="text-xl font-bold text-ink px-1">
                {isMaster
                  ? "Herramientas Master y Admin"
                  : "Herramientas de Administrador"}
              </Text>

              {isMaster && (
                <Pressable
                  onPress={() => router.push("/admin/usuarios" as any)}
                  accessibilityRole="button"
                  accessibilityLabel="Gestionar usuarios y asignar roles"
                  className="bg-surface p-5 rounded-2xl border-2 border-primary flex-row items-center justify-between active:bg-surface-muted shadow-sm"
                >
                  <View className="flex-row items-center flex-1 pr-3">
                    <View className="bg-primary-soft w-14 h-14 rounded-2xl items-center justify-center mr-4 border border-emerald-300">
                      <MaterialCommunityIcons
                        name="account-cog-outline"
                        size={30}
                        color={LoftColors.primary}
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xl font-bold text-ink">
                        Usuarios y Roles
                      </Text>
                      <Text className="text-base text-ink-secondary mt-0.5 leading-5">
                        Asignar o quitar rol de Admin a los usuarios
                      </Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={28}
                    color={LoftColors.primary}
                  />
                </Pressable>
              )}

              <Pressable
                onPress={() => router.push("/admin/catalogos" as any)}
                accessibilityRole="button"
                accessibilityLabel="Administrar catálogos de razas, líneas y colores"
                className="bg-surface p-5 rounded-2xl border-2 border-amber-400 flex-row items-center justify-between active:bg-surface-muted shadow-sm"
              >
                <View className="flex-row items-center flex-1 pr-3">
                  <View className="bg-accent-soft w-14 h-14 rounded-2xl items-center justify-center mr-4 border border-amber-300">
                    <MaterialCommunityIcons
                      name="shield-crown-outline"
                      size={30}
                      color={LoftColors.accent}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-ink">
                      Administrar Catálogos
                    </Text>
                    <Text className="text-base text-ink-secondary mt-0.5 leading-5">
                      Asociaciones ({asociaciones.length}) • Líneas ({lineas.length}) •
                      Colores ({colores.length})
                    </Text>
                  </View>
                </View>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={28}
                  color={LoftColors.accent}
                />
              </Pressable>
            </View>
          )}

          {/* Botón Cerrar Sesión */}
          <Pressable
            onPress={() => setShowLogoutModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
            className="bg-danger-soft border-2 border-red-300 min-h-[56px] py-4 px-5 rounded-2xl flex-row justify-center items-center active:opacity-80"
          >
            <MaterialCommunityIcons
              name="logout"
              size={24}
              color={LoftColors.danger}
            />
            <Text className="text-danger font-bold ml-2.5 text-lg">
              Cerrar Sesión
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Modal de Confirmación de Cerrar Sesión */}
      <Modal
        transparent={true}
        visible={showLogoutModal}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/60 px-5">
          <View className="bg-surface rounded-3xl p-6 w-full max-w-md border-2 border-border-strong shadow-xl items-center">
            <View className="bg-danger-soft w-16 h-16 rounded-full justify-center items-center mb-4 border-2 border-red-300">
              <MaterialCommunityIcons
                name="logout"
                size={32}
                color={LoftColors.danger}
              />
            </View>
            <Text className="text-2xl font-extrabold text-ink mb-2 text-center">
              ¿Cerrar Sesión?
            </Text>
            <Text className="text-ink-secondary text-lg text-center leading-6 mb-6">
              Tendrás que volver a escribir tu correo y contraseña para entrar
              de nuevo.
            </Text>

            <View className="flex-row w-full gap-3">
              <Pressable
                onPress={() => setShowLogoutModal(false)}
                accessibilityRole="button"
                className="flex-1 bg-surface-muted min-h-[54px] py-3.5 rounded-xl border-2 border-border-strong justify-center items-center active:opacity-80"
              >
                <Text className="text-center font-bold text-ink text-lg">
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                onPress={confirmLogout}
                accessibilityRole="button"
                className="flex-1 bg-danger min-h-[54px] py-3.5 rounded-xl justify-center items-center active:opacity-85"
              >
                <Text className="text-center font-bold text-white text-lg">
                  Sí, salir
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
