import { LoftColors } from "@/constants/theme";
import { useAuthStore } from "@/store/authStore";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { user, isAdmin, isMaster } = useAuthStore();
  const { palomas } = usePalomaStore();
  const { parejas } = useParejaStore();
  const insets = useSafeAreaInsets();

  const totalPalomas = palomas.length;
  const palomasActivas = palomas.filter((p) => p.estado === "activa").length;
  const totalMachos = palomas.filter((p) => p.sexo === "macho").length;
  const totalHembras = palomas.filter((p) => p.sexo === "hembra").length;
  const parejasActivas = parejas.filter((p) => p.estado !== "separada").length;

  const nombreCriador = user?.displayName?.trim() || "Criador";

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Cabecera Clásica del Palomar */}
        <View
          className="bg-primary px-5 pb-14 rounded-b-3xl"
          style={{ paddingTop: insets.top + 20 }}
        >
          <View className="w-full max-w-3xl mx-auto">
            <View className="flex-row items-center mb-3">
              <View className="bg-white/15 px-3.5 py-1.5 rounded-full flex-row items-center border border-white/25">
                <MaterialCommunityIcons name="bird" size={18} color="#FEF3C7" />
                <Text className="text-amber-100 text-sm font-bold tracking-wider uppercase ml-2">
                  Cuaderno Colombófilo
                </Text>
              </View>
            </View>

            <Text className="text-3xl font-extrabold text-white tracking-tight">
              Hola, {nombreCriador}
            </Text>
            <Text className="text-emerald-100 text-lg mt-1 leading-6">
              Resumen y accesos rápidos de tu palomar
            </Text>
          </View>
        </View>

        {/* Contenido Principal Centrado */}
        <View className="px-4 -mt-8 w-full max-w-3xl mx-auto">
          {/* Tarjeta de Resumen del Palomar */}
          <View className="bg-surface rounded-3xl p-5 border-2 border-border-strong shadow-sm mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <View className="bg-primary-soft p-2.5 rounded-xl mr-3">
                  <MaterialCommunityIcons
                    name="barn"
                    size={26}
                    color={LoftColors.primary}
                  />
                </View>
                <Text className="text-xl font-bold text-ink">
                  Mi Palomar Hoy
                </Text>
              </View>
              <View className="bg-accent-soft px-3 py-1 rounded-full border border-amber-300">
                <Text className="text-accent font-bold text-sm">
                  {totalPalomas} {totalPalomas === 1 ? "ave" : "aves"}
                </Text>
              </View>
            </View>

            {/* Cuadrícula 2x2 de Estadísticas Claras y Grandes */}
            <View className="flex-row gap-3 mb-3">
              <Pressable
                onPress={() => router.push("/(tabs)/palomas")}
                accessibilityRole="button"
                accessibilityLabel={`Total de palomas: ${totalPalomas}`}
                className="flex-1 bg-canvas p-4 rounded-2xl border-2 border-border-strong active:opacity-80"
              >
                <View className="flex-row items-center mb-1">
                  <MaterialCommunityIcons
                    name="bird"
                    size={22}
                    color={LoftColors.primary}
                  />
                  <Text className="text-base font-bold text-ink-secondary ml-2">
                    Total
                  </Text>
                </View>
                <Text className="text-3xl font-extrabold text-ink">
                  {totalPalomas}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/(tabs)/palomas")}
                accessibilityRole="button"
                accessibilityLabel={`Palomas activas: ${palomasActivas}`}
                className="flex-1 bg-primary-soft p-4 rounded-2xl border-2 border-emerald-300 active:opacity-80"
              >
                <View className="flex-row items-center mb-1">
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={22}
                    color={LoftColors.primary}
                  />
                  <Text className="text-base font-bold text-primary ml-2">
                    Activas
                  </Text>
                </View>
                <Text className="text-3xl font-extrabold text-primary">
                  {palomasActivas}
                </Text>
              </Pressable>
            </View>

            <View className="flex-row gap-3 mb-5">
              <Pressable
                onPress={() => router.push("/(tabs)/palomas")}
                accessibilityRole="button"
                accessibilityLabel={`Machos registrados: ${totalMachos}`}
                className="flex-1 bg-male-bg p-4 rounded-2xl border-2 border-blue-300 active:opacity-80"
              >
                <View className="flex-row items-center mb-1">
                  <MaterialCommunityIcons
                    name="gender-male"
                    size={22}
                    color={LoftColors.maleInk}
                  />
                  <Text className="text-base font-bold text-male-ink ml-1.5">
                    Machos
                  </Text>
                </View>
                <Text className="text-3xl font-extrabold text-male-ink">
                  {totalMachos}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/(tabs)/palomas")}
                accessibilityRole="button"
                accessibilityLabel={`Hembras registradas: ${totalHembras}`}
                className="flex-1 bg-female-bg p-4 rounded-2xl border-2 border-pink-300 active:opacity-80"
              >
                <View className="flex-row items-center mb-1">
                  <MaterialCommunityIcons
                    name="gender-female"
                    size={22}
                    color={LoftColors.femaleInk}
                  />
                  <Text className="text-base font-bold text-female-ink ml-1.5">
                    Hembras
                  </Text>
                </View>
                <Text className="text-3xl font-extrabold text-female-ink">
                  {totalHembras}
                </Text>
              </Pressable>
            </View>

            {/* Botón Principal Grande */}
            <Pressable
              onPress={() => router.push("/(tabs)/palomas")}
              accessibilityRole="button"
              accessibilityLabel="Ver todas mis palomas"
              className="bg-primary active:bg-primary-dark min-h-[58px] px-5 py-4 rounded-2xl flex-row justify-between items-center shadow-sm"
            >
              <View className="flex-row items-center">
                <MaterialCommunityIcons
                  name="format-list-bulleted"
                  size={26}
                  color="#FFFFFF"
                />
                <Text className="text-white font-bold text-xl ml-3">
                  Ver Mis Palomas
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          {/* Acciones Principales */}
          <Text className="text-xl font-bold text-ink mb-3 px-1">
            ¿Qué deseas hacer ahora?
          </Text>

          <View className="gap-3.5">
            <Pressable
              onPress={() => router.push("/parejas" as any)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir registro de parejas, ${parejasActivas} activas`}
              className="bg-surface p-5 rounded-2xl border-2 border-primary flex-row items-center justify-between active:bg-surface-muted shadow-sm"
            >
              <View className="flex-row items-center flex-1 pr-3">
                <View className="bg-primary-soft w-14 h-14 rounded-2xl items-center justify-center mr-4 border border-emerald-300">
                  <MaterialCommunityIcons
                    name="heart-multiple"
                    size={30}
                    color={LoftColors.primary}
                  />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center flex-wrap gap-2">
                    <Text className="text-xl font-bold text-ink">
                      Registro de Parejas
                    </Text>
                    <View className="bg-accent-soft border border-amber-300 px-2.5 py-0.5 rounded-full">
                      <Text className="text-accent font-bold text-sm">
                        {parejasActivas}{" "}
                        {parejasActivas === 1 ? "activa" : "activas"}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-base text-ink-secondary mt-0.5 leading-5">
                    Emparejar macho y hembra, ver pichones y registrar crías
                  </Text>
                </View>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color={LoftColors.primary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push("/paloma/nueva")}
              accessibilityRole="button"
              accessibilityLabel="Registrar una paloma nueva"
              className="bg-surface p-5 rounded-2xl border-2 border-border-strong flex-row items-center justify-between active:bg-surface-muted shadow-sm"
            >
              <View className="flex-row items-center flex-1 pr-3">
                <View className="bg-primary-soft w-14 h-14 rounded-2xl items-center justify-center mr-4 border border-emerald-300">
                  <MaterialCommunityIcons
                    name="plus-circle"
                    size={32}
                    color={LoftColors.primary}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold text-ink">
                    Registrar Paloma Nueva
                  </Text>
                  <Text className="text-base text-ink-secondary mt-0.5 leading-5">
                    Anotar anillo, año, línea, color y pareja
                  </Text>
                </View>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color={LoftColors.inkSecondary}
              />
            </Pressable>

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
                      Usuarios y Roles (Master)
                    </Text>
                    <Text className="text-base text-ink-secondary mt-0.5 leading-5">
                      Ver cuentas registradas y asignar quién es Admin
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

            {isAdmin && (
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
                      Agregar, editar o borrar asociaciones, líneas y colores
                    </Text>
                  </View>
                </View>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={28}
                  color={LoftColors.accent}
                />
              </Pressable>
            )}

            <Pressable
              onPress={() => router.push("/(tabs)/perfil")}
              accessibilityRole="button"
              accessibilityLabel="Ir a mi perfil de criador"
              className="bg-surface p-5 rounded-2xl border-2 border-border-strong flex-row items-center justify-between active:bg-surface-muted shadow-sm"
            >
              <View className="flex-row items-center flex-1 pr-3">
                <View className="bg-accent-soft w-14 h-14 rounded-2xl items-center justify-center mr-4 border border-amber-300">
                  <MaterialCommunityIcons
                    name="account-circle"
                    size={32}
                    color={LoftColors.accent}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold text-ink">
                    Mi Perfil de Criador
                  </Text>
                  <Text className="text-base text-ink-secondary mt-0.5 leading-5">
                    Cambiar tu nombre, foto o cerrar sesión
                  </Text>
                </View>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color={LoftColors.inkSecondary}
              />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
