import { LoftColors } from "@/constants/theme";
import { useAuthStore } from "@/store/authStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const { iniciarSesion, registrarse, cargando } = useAuthStore();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Toast.show({
        type: "error",
        text1: "Faltan datos",
        text2: "Por favor escribe tu correo y contraseña",
      });
      return;
    }

    try {
      if (isRegister) {
        if (!nombre.trim()) {
          Toast.show({
            type: "error",
            text1: "Falta tu nombre",
            text2: "Por favor escribe tu nombre completo",
          });
          return;
        }
        await registrarse(email.trim(), password, nombre.trim());
        Toast.show({
          type: "success",
          text1: "Cuenta creada",
          text2: "Ya puedes entrar a tu palomar",
        });
        setIsRegister(false);
      } else {
        await iniciarSesion(email.trim(), password);
        router.replace("/");
      }
    } catch {
      Toast.show({
        type: "error",
        text1: "No se pudo entrar",
        text2:
          useAuthStore.getState().error ||
          "Revisa tu correo y contraseña e intenta de nuevo",
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 20,
          paddingVertical: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-md mx-auto">
          {/* Emblema del Palomar */}
          <View className="mb-8 items-center">
            <View
              className="w-24 h-24 rounded-full bg-primary items-center justify-center mb-4"
              style={{
                borderWidth: 4,
                borderColor: LoftColors.accentSoft,
              }}
            >
              <MaterialCommunityIcons name="bird" size={50} color="#FFFFFF" />
            </View>
            <View className="bg-accent-soft px-4 py-1.5 rounded-full border border-amber-300 mb-3">
              <Text className="text-accent font-bold text-sm tracking-wider uppercase">
                Cuaderno Colombófilo
              </Text>
            </View>
            <Text className="text-4xl font-extrabold text-ink tracking-tight text-center">
              Pigeon Apps
            </Text>
            <Text className="text-ink-secondary mt-2 text-center text-lg leading-6">
              Control claro de anillos, vacunas y árbol genealógico de tu palomar
            </Text>
          </View>

          {/* Tarjeta de Acceso */}
          <View className="bg-surface rounded-3xl p-6 border-2 border-border-strong shadow-sm">
            <Text className="text-2xl font-bold text-ink mb-6 text-center">
              {isRegister ? "Crear Cuenta Nueva" : "Entrar a Mi Palomar"}
            </Text>

            {/* Nombre (solo registro) */}
            {isRegister && (
              <View className="mb-5">
                <Text className="text-base font-bold text-ink mb-2">
                  Nombre Completo
                </Text>
                <TextInput
                  className="bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 border-border-strong text-ink text-lg"
                  placeholder="Ej: Don Roberto García"
                  value={nombre}
                  onChangeText={setNombre}
                  autoCapitalize="words"
                  autoComplete="name"
                  editable={!cargando}
                  placeholderTextColor={LoftColors.placeholder}
                />
              </View>
            )}

            {/* Correo Electrónico */}
            <View className="mb-5">
              <Text className="text-base font-bold text-ink mb-2">
                Correo Electrónico
              </Text>
              <TextInput
                className="bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 border-border-strong text-ink text-lg"
                placeholder="ejemplo@correo.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!cargando}
                placeholderTextColor={LoftColors.placeholder}
              />
            </View>

            {/* Contraseña con botón de Mostrar/Ocultar */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-base font-bold text-ink">Contraseña</Text>
                <Pressable
                  onPress={() => setMostrarPassword((prev) => !prev)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={
                    mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="flex-row items-center px-3 py-1.5 rounded-lg bg-surface-muted active:opacity-75"
                >
                  <MaterialCommunityIcons
                    name={mostrarPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={LoftColors.ink}
                  />
                  <Text className="text-ink font-bold text-sm ml-1.5">
                    {mostrarPassword ? "Ocultar" : "Ver"}
                  </Text>
                </Pressable>
              </View>
              <TextInput
                className="bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 border-border-strong text-ink text-lg"
                placeholder="Escribe tu contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!mostrarPassword}
                autoComplete={isRegister ? "new-password" : "current-password"}
                editable={!cargando}
                placeholderTextColor={LoftColors.placeholder}
              />
            </View>

            {/* Botón Principal */}
            <Pressable
              onPress={handleLogin}
              disabled={cargando}
              accessibilityRole="button"
              accessibilityLabel={
                isRegister ? "Crear cuenta nueva" : "Iniciar sesión"
              }
              className="bg-primary active:bg-primary-dark min-h-[58px] px-5 py-4 rounded-2xl mb-4 flex-row justify-center items-center shadow-sm"
            >
              {cargando ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name={isRegister ? "account-plus" : "login"}
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text className="text-center font-bold text-white text-xl ml-2.5">
                    {isRegister ? "Crear Cuenta" : "Iniciar Sesión"}
                  </Text>
                </>
              )}
            </Pressable>

            {/* Cambiar entre Iniciar Sesión y Registro */}
            <Pressable
              onPress={() => setIsRegister((prev) => !prev)}
              disabled={cargando}
              accessibilityRole="button"
              className="min-h-[50px] py-3 px-4 rounded-xl bg-surface-muted active:opacity-80 justify-center items-center"
            >
              <Text className="text-center text-ink text-base font-medium">
                {isRegister ? "¿Ya tienes cuenta? " : "¿Primera vez aquí? "}
                <Text className="font-extrabold text-primary underline">
                  {isRegister ? "Inicia Sesión" : "Regístrate"}
                </Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
