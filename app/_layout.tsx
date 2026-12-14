import "../suppress-warnings";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, useRootNavigationState, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, LogBox, Platform, Text, View } from "react-native";
import "react-native-reanimated";
import Toast from "react-native-toast-message";
import "../global.css";

import { LoftColors } from "@/constants/theme";
import { catalogoService } from "@/services/catalogoService";
import { palomaService } from "@/services/palomaService";
import { parejaService } from "@/services/parejaService";
import { useAuthStore } from "@/store/authStore";
import { useCatalogoStore } from "@/store/catalogoStore";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";

// Ignorar advertencias inofensivas de deprecación de React Native Web
// generadas por librerías internas como React Navigation
LogBox.ignoreLogs([
  "props.pointerEvents is deprecated",
  '"shadow*" style props are deprecated',
]);

const PalomarTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: LoftColors.primary,
    background: LoftColors.canvas,
    card: LoftColors.surface,
    text: LoftColors.ink,
    border: LoftColors.border,
  },
};

export default function RootLayout() {
  const { user, verificarUsuario, cargando } = useAuthStore();
  const { setPalomas } = usePalomaStore();
  const { setParejas } = useParejaStore();
  const { setCatalogos } = useCatalogoStore();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    verificarUsuario();
  }, [verificarUsuario]);

  // Cargar fuente Atkinson Hyperlegible en Web sin bloquear el render inicial
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    if (document.getElementById("atkinson-hyperlegible-font")) return;

    const link = document.createElement("link");
    link.id = "atkinson-hyperlegible-font";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap";
    document.head.appendChild(link);
  }, []);

  // Sincronización global en tiempo real de palomas y parejas
  useEffect(() => {
    if (!user?.uid) return;

    const unsubPalomas = palomaService.escucharPalomas(
      user.uid,
      (datosFirebase) => {
        setPalomas(datosFirebase);
      },
    );

    const unsubParejas = parejaService.escucharParejas(
      user.uid,
      (datosParejas) => {
        setParejas(datosParejas);
      },
    );

    const unsubCatalogos = catalogoService.escucharCatalogos(
      (datosCatalogos) => {
        setCatalogos(datosCatalogos);
      },
    );

    return () => {
      unsubPalomas();
      unsubParejas();
      unsubCatalogos();
    };
  }, [user?.uid, setPalomas, setParejas, setCatalogos]);

  // Guardián de Rutas (Protected Routes)
  useEffect(() => {
    if (!rootNavigationState?.key || cargando) return;

    const inAuthGroup = segments[0] === "auth";

    if (!user && !inAuthGroup) {
      router.replace("/auth/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, segments, cargando, rootNavigationState?.key, router]);

  if (cargando) {
    return (
      <View className="flex-1 bg-canvas justify-center items-center px-6">
        <ActivityIndicator size="large" color={LoftColors.primary} />
        <Text className="text-ink text-lg font-bold mt-4">
          Abriendo tu palomar...
        </Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={PalomarTheme}>
      <Stack
        screenOptions={{
          headerBackTitle: "Volver",
          headerShown: false,
          headerTintColor: LoftColors.primary,
          headerStyle: {
            backgroundColor: LoftColors.surface,
          },
          headerTitleStyle: {
            color: LoftColors.ink,
            fontWeight: "700",
            fontSize: 20,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="auth/login"
          options={{
            headerShown: false,
            animation: "none",
          }}
        />
        <Stack.Screen name="(tabs)" options={{ title: "Inicio" }} />
        <Stack.Screen
          name="modal"
          options={{
            presentation: "modal",
            title: "Información",
            headerShown: true,
          }}
        />
        <Stack.Screen
          name="parejas/index"
          options={{
            title: "Registro de Parejas",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="admin/catalogos"
          options={{
            title: "Administrar Catálogos",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="admin/usuarios"
          options={{
            title: "Usuarios y Roles",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="paloma/[id]"
          options={{
            title: "Ficha de Paloma",
            headerShown: true,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="paloma/nueva"
          options={{
            headerShown: false,
            presentation: "transparentModal",
            animation: "fade",
          }}
        />
        <Stack.Screen
          name="paloma/editar/[id]"
          options={{
            headerShown: false,
            presentation: "transparentModal",
            animation: "fade",
          }}
        />
      </Stack>
      <StatusBar style="dark" />
      <Toast />
    </ThemeProvider>
  );
}
