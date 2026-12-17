import { CatalogoSelectorModal } from "@/components/CatalogoSelectorModal";
import { LoftColors } from "@/constants/theme";
import { palomaService } from "@/services/palomaService";
import { storageService } from "@/services/storageService";
import { useAuthStore } from "@/store/authStore";
import { usePalomaStore } from "@/store/palomaStore";
import { useParejaStore } from "@/store/parejaStore";
import { CatalogoItem, Paloma, TipoCatalogo } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
import Toast from "react-native-toast-message";
import { z } from "zod";

const palomaSchema = z.object({
  asociacion: z.string().optional(),
  asociacionSiglas: z.string().optional(),
  anillo: z.string().trim().min(1, "Por favor escribe el número de anillo"),
  anio: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Escribe un año de 4 dígitos (Ej: 2025)"),
  sexo: z.enum(["macho", "hembra"]),
  color: z.string().trim().min(1, "Por favor elige el color o plumaje"),
  linea: z.string().trim().min(1, "Por favor elige la línea"),
  nombre: z.string().optional(),
  notas: z.string().optional(),
  estado: z.enum([
    "activa",
    "vendida",
    "prestada",
    "extraviada",
    "fallecida",
    "retirada",
  ]),
});

type PalomaFormData = z.infer<typeof palomaSchema>;

interface CrearPalomaFormProps {
  padreId?: string;
  madreId?: string;
  palomaAEditar?: Paloma;
}

const OPCIONES_ESTADO: {
  val: Paloma["estado"];
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
}[] = [
  { val: "activa", label: "Activa", icon: "check-circle-outline" },
  { val: "vendida", label: "Vendida", icon: "cash-check" },
  { val: "prestada", label: "Prestada", icon: "handshake-outline" },
  { val: "extraviada", label: "Extraviada", icon: "map-marker-question-outline" },
  { val: "retirada", label: "Retirada", icon: "home-outline" },
  { val: "fallecida", label: "Fallecida", icon: "heart-off-outline" },
];

const obtenerAnioInicial = (paloma?: Paloma): string => {
  if (paloma?.anio && /^\d{4}$/.test(String(paloma.anio))) {
    return String(paloma.anio);
  }
  if (paloma?.fechaNacimiento) {
    const d = new Date(paloma.fechaNacimiento);
    if (!Number.isNaN(d.getTime())) {
      return String(d.getFullYear());
    }
  }
  return String(new Date().getFullYear());
};

const extraerNumeroSinPrefijo = (anillo?: string, siglas?: string): string => {
  const limpio = (anillo || "").trim();
  const s = (siglas || "").trim().toUpperCase();
  if (!s) return limpio;
  const prefijo = `${s}-`;
  if (limpio.toUpperCase().startsWith(prefijo)) {
    return limpio.slice(prefijo.length);
  }
  return limpio;
};

const construirAnilloCompleto = (numero: string, siglas?: string): string => {
  const numLimpio = extraerNumeroSinPrefijo(numero, siglas);
  const s = (siglas || "").trim().toUpperCase();
  return s ? `${s}-${numLimpio}` : numLimpio;
};

export const CrearPalomaForm: React.FC<CrearPalomaFormProps> = ({
  padreId,
  madreId,
  palomaAEditar,
}) => {
  const [fotos, setFotos] = useState<string[]>(
    palomaAEditar?.fotos || (palomaAEditar?.foto ? [palomaAEditar.foto] : []),
  );

  const [padreSeleccionado, setPadreSeleccionado] = useState<string | undefined>(
    palomaAEditar?.padreId || padreId,
  );
  const [madreSeleccionada, setMadreSeleccionada] = useState<string | undefined>(
    palomaAEditar?.madreId || madreId,
  );

  const [modalPadresVisible, setModalPadresVisible] = useState(false);
  const [modalParejasVisible, setModalParejasVisible] = useState(false);
  const [catalogoActivo, setCatalogoActivo] = useState<TipoCatalogo | null>(
    null,
  );
  const [tipoPadre, setTipoPadre] = useState<"padre" | "madre">("padre");
  const [busquedaPadre, setBusquedaPadre] = useState("");
  const [busquedaPareja, setBusquedaPareja] = useState("");

  const { palomas } = usePalomaStore();
  const { parejas } = useParejaStore();
  const { user } = useAuthStore();

  const machos = palomas.filter(
    (p) => p.sexo === "macho" && p.id !== palomaAEditar?.id,
  );
  const hembras = palomas.filter(
    (p) => p.sexo === "hembra" && p.id !== palomaAEditar?.id,
  );

  const parejasDisponibles = useMemo(
    () =>
      parejas.filter(
        (par) =>
          par.machoId !== palomaAEditar?.id &&
          par.hembraId !== palomaAEditar?.id,
      ),
    [parejas, palomaAEditar?.id],
  );

  const parejaCoincidente = useMemo(
    () =>
      parejasDisponibles.find(
        (par) =>
          par.machoId === padreSeleccionado &&
          par.hembraId === madreSeleccionada,
      ),
    [parejasDisponibles, padreSeleccionado, madreSeleccionada],
  );

  const [mostrarSeleccionIndividual, setMostrarSeleccionIndividual] = useState(
    () =>
      Boolean(
        (palomaAEditar?.padreId || palomaAEditar?.madreId) &&
          !parejas.some(
            (par) =>
              par.machoId === palomaAEditar?.padreId &&
              par.hembraId === palomaAEditar?.madreId,
          ),
      ),
  );

  const parejasFiltradas = useMemo(() => {
    const q = busquedaPareja.trim().toLowerCase();
    if (!q) return parejasDisponibles;
    return parejasDisponibles.filter((par) => {
      const m = palomas.find((p) => p.id === par.machoId);
      const h = palomas.find((p) => p.id === par.hembraId);
      return (
        par.jaula?.toLowerCase().includes(q) ||
        m?.anillo?.toLowerCase().includes(q) ||
        m?.nombre?.toLowerCase().includes(q) ||
        h?.anillo?.toLowerCase().includes(q) ||
        h?.nombre?.toLowerCase().includes(q)
      );
    });
  }, [parejasDisponibles, busquedaPareja, palomas]);

  const candidatosPadres = useMemo(() => {
    const base = tipoPadre === "padre" ? machos : hembras;
    const q = busquedaPadre.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.nombre?.toLowerCase().includes(q) ||
        p.anillo?.toLowerCase().includes(q) ||
        (p.linea || p.raza)?.toLowerCase().includes(q),
    );
  }, [tipoPadre, machos, hembras, busquedaPadre]);

  const padreObj = palomas.find((p) => p.id === padreSeleccionado);
  const madreObj = palomas.find((p) => p.id === madreSeleccionada);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PalomaFormData>({
    resolver: zodResolver(palomaSchema),
    defaultValues: {
      asociacion: palomaAEditar?.asociacion || "",
      asociacionSiglas: palomaAEditar?.asociacionSiglas || "",
      anillo: extraerNumeroSinPrefijo(
        palomaAEditar?.anillo,
        palomaAEditar?.asociacionSiglas,
      ),
      anio: obtenerAnioInicial(palomaAEditar),
      sexo: palomaAEditar?.sexo || "macho",
      color: palomaAEditar?.color || "",
      linea: palomaAEditar?.linea || palomaAEditar?.raza || "",
      nombre:
        palomaAEditar?.nombre &&
        palomaAEditar.nombre !== `Anillo ${palomaAEditar.anillo}`
          ? palomaAEditar.nombre
          : "",
      notas: palomaAEditar?.notas || "",
      estado: palomaAEditar?.estado || "activa",
    },
  });

  const asociacionActual = watch("asociacion") || "";
  const siglasActuales = watch("asociacionSiglas") || "";
  const numeroAnilloActual = watch("anillo") || "";

  const aplicarAsociacionAlAnillo = (item: CatalogoItem) => {
    const siglasNuevas = (item.siglas || "").trim().toUpperCase();
    const siglasAnteriores = siglasActuales.trim().toUpperCase();

    setValue("asociacion", item.nombre);
    setValue("asociacionSiglas", siglasNuevas);

    // Mantener solo el número editable sin duplicar prefijos viejos o nuevos
    const sinAnterior = extraerNumeroSinPrefijo(
      watch("anillo"),
      siglasAnteriores,
    );
    const soloNumero = extraerNumeroSinPrefijo(sinAnterior, siglasNuevas);
    setValue("anillo", soloNumero);
  };

  const quitarAsociacion = () => {
    setValue("asociacion", "");
    setValue("asociacionSiglas", "");
  };

  const seleccionarFotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      const nuevasUris = result.assets.map((a) => a.uri);
      setFotos((prev) => [...prev, ...nuevasUris]);
    }
  };

  const eliminarFoto = (index: number) => {
    setFotos((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: PalomaFormData) => {
    if (!user?.uid) {
      Toast.show({
        type: "error",
        text1: "Error de sesión",
        text2: "No hay sesión activa.",
      });
      return;
    }

    try {
      const urlsFinales: string[] = [];

      for (let i = 0; i < fotos.length; i++) {
        const uri = fotos[i];
        if (uri.startsWith("http")) {
          urlsFinales.push(uri);
        } else {
          const urlDescarga = await storageService.subirImagen(uri, user.uid, i);
          urlsFinales.push(urlDescarga);
        }
      }

      const anioNumero = parseInt(data.anio, 10) || new Date().getFullYear();
      const fechaNacimientoFinal = new Date(anioNumero, 0, 1, 12, 0, 0);
      const asociacionLimpia = data.asociacion?.trim() || "";
      const siglasLimpias = data.asociacionSiglas?.trim().toUpperCase() || "";
      const anilloFinal = construirAnilloCompleto(data.anillo, siglasLimpias);
      const nombreFinal = data.nombre?.trim() || `Anillo ${anilloFinal}`;

      if (palomaAEditar) {
        const palomaActualizada: any = {
          ...palomaAEditar,
          anillo: anilloFinal,
          asociacion: asociacionLimpia || null,
          asociacionSiglas: siglasLimpias || null,
          anio: data.anio.trim(),
          sexo: data.sexo,
          color: data.color.trim(),
          linea: data.linea.trim(),
          raza: data.linea.trim(),
          nombre: nombreFinal,
          notas: data.notas?.trim() || "",
          estado: data.estado,
          fechaNacimiento: fechaNacimientoFinal,
          fotos: urlsFinales.length > 0 ? urlsFinales : null,
          foto: null,
          updatedAt: new Date(),
        };

        palomaActualizada.padreId = padreSeleccionado || null;
        palomaActualizada.madreId = madreSeleccionada || null;

        await palomaService.actualizarPaloma(user.uid, palomaActualizada);

        const fotosAntiguas =
          palomaAEditar.fotos || (palomaAEditar.foto ? [palomaAEditar.foto] : []);
        const fotosEliminadas = fotosAntiguas.filter(
          (url) => !urlsFinales.includes(url),
        );

        for (const url of fotosEliminadas) {
          await storageService.eliminarImagen(url);
        }

        Toast.show({
          type: "success",
          text1: "Cambios guardados",
          text2: "La ficha de la paloma se actualizó correctamente",
        });
      } else {
        const nuevaPaloma: Omit<Paloma, "id"> = {
          anillo: anilloFinal,
          ...(asociacionLimpia ? { asociacion: asociacionLimpia } : {}),
          ...(siglasLimpias ? { asociacionSiglas: siglasLimpias } : {}),
          anio: data.anio.trim(),
          sexo: data.sexo,
          color: data.color.trim(),
          linea: data.linea.trim(),
          raza: data.linea.trim(),
          nombre: nombreFinal,
          notas: data.notas?.trim() || "",
          estado: data.estado,
          fechaNacimiento: fechaNacimientoFinal,
          ...(urlsFinales.length > 0 ? { fotos: urlsFinales } : {}),
          vacunas: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        if (padreSeleccionado) nuevaPaloma.padreId = padreSeleccionado;
        if (madreSeleccionada) nuevaPaloma.madreId = madreSeleccionada;

        await palomaService.crearPaloma(user.uid, nuevaPaloma);

        Toast.show({
          type: "success",
          text1: "Paloma registrada",
          text2: "Se agregó correctamente a tu palomar",
        });
      }

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/(tabs)");
      }
    } catch (error) {
      console.error("Error al guardar:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo guardar la paloma",
      });
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* 1. Datos Principales */}
      <View className="bg-surface p-4 rounded-2xl border-2 border-border-strong mb-5">
        <Text className="text-lg font-extrabold text-ink mb-4">
          Datos de la Paloma
        </Text>

        {/* Asociación (primero, para llenar las siglas en el Anillo) */}
        <View className="mb-4">
          <Text className="text-base font-bold text-ink mb-1.5">
            Asociación (agrega siglas al anillo)
          </Text>
          <Pressable
            onPress={() => setCatalogoActivo("asociaciones")}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Elegir asociación del catálogo"
            className={`px-4 py-3.5 min-h-[54px] rounded-xl border-2 flex-row items-center justify-between active:bg-surface-muted ${
              asociacionActual
                ? "bg-primary-soft/60 border-primary"
                : "bg-canvas border-border-strong"
            }`}
          >
            <View className="flex-row items-center flex-1 min-w-0 pr-2">
              {siglasActuales ? (
                <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md mr-2.5 shrink-0">
                  <Text className="text-ink font-extrabold text-sm">
                    {siglasActuales}
                  </Text>
                </View>
              ) : null}
              <Text
                className={`text-base flex-1 min-w-0 ${
                  asociacionActual
                    ? "text-ink font-bold"
                    : "text-ink-secondary"
                }`}
                numberOfLines={1}
              >
                {asociacionActual || "Tocar para elegir asociación..."}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-down"
              size={26}
              color={LoftColors.inkSecondary}
            />
          </Pressable>
        </View>

        {/* Anillo + Año */}
        <View className="flex-row gap-2.5 mb-4">
          <View className="flex-1 min-w-0">
            <Text className="text-base font-bold text-ink mb-1.5">
              Anillo *
            </Text>
            <Controller
              control={control}
              name="anillo"
              render={({ field: { onChange, value } }) => (
                <View
                  className={`flex-row items-center bg-canvas min-h-[54px] rounded-xl border-2 overflow-hidden ${
                    errors.anillo ? "border-danger" : "border-border-strong"
                  }`}
                >
                  {siglasActuales ? (
                    <View className="bg-accent-soft border-r-2 border-amber-400 px-3 self-stretch justify-center items-center shrink-0">
                      <Text className="text-ink font-extrabold text-base tracking-wide">
                        {siglasActuales}-
                      </Text>
                    </View>
                  ) : null}
                  <TextInput
                    className="flex-1 min-w-0 px-3 py-3 text-ink text-base font-bold"
                    placeholder={siglasActuales ? "Ej: 25-014" : "Ej: FCM-25-014"}
                    placeholderTextColor={LoftColors.placeholder}
                    value={value}
                    onChangeText={onChange}
                    autoCapitalize="characters"
                    editable={!isSubmitting}
                  />
                </View>
              )}
            />
            {siglasActuales && numeroAnilloActual.trim().length > 0 && !errors.anillo && (
              <Text className="text-xs font-bold text-primary mt-1">
                Anillo completo:{" "}
                {construirAnilloCompleto(numeroAnilloActual, siglasActuales)}
              </Text>
            )}
            {errors.anillo && (
              <Text className="text-sm font-bold text-danger mt-1.5">
                {errors.anillo.message}
              </Text>
            )}
          </View>

          <View className="w-[92px] shrink-0">
            <Text className="text-base font-bold text-ink mb-1.5">Año *</Text>
            <Controller
              control={control}
              name="anio"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`bg-canvas px-2.5 py-3.5 min-h-[54px] rounded-xl border-2 text-ink text-lg font-bold text-center ${
                    errors.anio ? "border-danger" : "border-border-strong"
                  }`}
                  placeholder="2025"
                  placeholderTextColor={LoftColors.placeholder}
                  value={value}
                  onChangeText={(txt) =>
                    onChange(txt.replace(/[^0-9]/g, "").slice(0, 4))
                  }
                  keyboardType="numeric"
                  maxLength={4}
                  editable={!isSubmitting}
                />
              )}
            />
            {errors.anio && (
              <Text className="text-sm font-bold text-danger mt-1.5">
                {errors.anio.message}
              </Text>
            )}
          </View>
        </View>

        {/* Sexo */}
        <View className="mb-4">
          <Text className="text-base font-bold text-ink mb-2">Sexo *</Text>
          <Controller
            control={control}
            name="sexo"
            render={({ field: { onChange, value } }) => (
              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => onChange("macho")}
                  disabled={isSubmitting}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: value === "macho" }}
                  className={`flex-1 min-h-[56px] px-4 py-3 rounded-xl border-2 flex-row items-center justify-center ${
                    value === "macho"
                      ? "bg-male-ink border-blue-900"
                      : "bg-male-bg border-blue-300"
                  }`}
                >
                  <MaterialCommunityIcons
                    name="gender-male"
                    size={22}
                    color={value === "macho" ? "#FFFFFF" : LoftColors.maleInk}
                  />
                  <Text
                    className={`text-lg font-extrabold ml-2 ${
                      value === "macho" ? "text-white" : "text-male-ink"
                    }`}
                  >
                    Macho
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => onChange("hembra")}
                  disabled={isSubmitting}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: value === "hembra" }}
                  className={`flex-1 min-h-[56px] px-4 py-3 rounded-xl border-2 flex-row items-center justify-center ${
                    value === "hembra"
                      ? "bg-female-ink border-pink-900"
                      : "bg-female-bg border-pink-300"
                  }`}
                >
                  <MaterialCommunityIcons
                    name="gender-female"
                    size={22}
                    color={
                      value === "hembra" ? "#FFFFFF" : LoftColors.femaleInk
                    }
                  />
                  <Text
                    className={`text-lg font-extrabold ml-2 ${
                      value === "hembra" ? "text-white" : "text-female-ink"
                    }`}
                  >
                    Hembra
                  </Text>
                </Pressable>
              </View>
            )}
          />
        </View>

        {/* Color (desde Catálogo) */}
        <View className="mb-4">
          <Text className="text-base font-bold text-ink mb-1.5">
            Color / Plumaje *
          </Text>
          <Controller
            control={control}
            name="color"
            render={({ field: { value } }) => (
              <Pressable
                onPress={() => setCatalogoActivo("colores")}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Elegir color del catálogo"
                className={`bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 flex-row items-center justify-between active:bg-surface-muted ${
                  errors.color ? "border-danger" : "border-border-strong"
                }`}
              >
                <Text
                  className={`text-lg flex-1 pr-2 ${
                    value ? "text-ink font-bold" : "text-ink-secondary"
                  }`}
                >
                  {value || "Tocar para elegir color..."}
                </Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={26}
                  color={LoftColors.inkSecondary}
                />
              </Pressable>
            )}
          />
          {errors.color && (
            <Text className="text-sm font-bold text-danger mt-1.5">
              {errors.color.message}
            </Text>
          )}
        </View>

        {/* Línea (desde Catálogo) */}
        <View className="mb-4">
          <Text className="text-base font-bold text-ink mb-1.5">Línea *</Text>
          <Controller
            control={control}
            name="linea"
            render={({ field: { value } }) => (
              <Pressable
                onPress={() => setCatalogoActivo("lineas")}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Elegir línea del catálogo"
                className={`bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 flex-row items-center justify-between active:bg-surface-muted ${
                  errors.linea ? "border-danger" : "border-border-strong"
                }`}
              >
                <Text
                  className={`text-lg flex-1 pr-2 ${
                    value ? "text-ink font-bold" : "text-ink-secondary"
                  }`}
                >
                  {value || "Tocar para elegir línea..."}
                </Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={26}
                  color={LoftColors.inkSecondary}
                />
              </Pressable>
            )}
          />
          {errors.linea && (
            <Text className="text-sm font-bold text-danger mt-1.5">
              {errors.linea.message}
            </Text>
          )}
        </View>

        {/* Nombre / Apodo (Opcional) */}
        <View className="mb-4">
          <Text className="text-base font-bold text-ink mb-1.5">
            Nombre o Apodo (opcional)
          </Text>
          <Controller
            control={control}
            name="nombre"
            render={({ field: { onChange, value } }) => (
              <TextInput
                className="bg-canvas px-4 py-3.5 min-h-[54px] rounded-xl border-2 border-border-strong text-ink text-base"
                placeholder="Si lo dejas vacío usa el anillo"
                placeholderTextColor={LoftColors.placeholder}
                value={value}
                onChangeText={onChange}
                editable={!isSubmitting}
              />
            )}
          />
        </View>

        {/* Estado */}
        <View>
          <Text className="text-base font-bold text-ink mb-2">Estado *</Text>
          <Controller
            control={control}
            name="estado"
            render={({ field: { onChange, value } }) => (
              <View className="flex-row flex-wrap gap-2.5">
                {OPCIONES_ESTADO.map((opcion) => {
                  const selected = value === opcion.val;
                  return (
                    <Pressable
                      key={opcion.val}
                      onPress={() => onChange(opcion.val)}
                      disabled={isSubmitting}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      className={`min-h-[50px] py-2.5 px-4 rounded-xl border-2 flex-row items-center ${
                        selected
                          ? "bg-primary border-primary-dark"
                          : "bg-canvas border-border-strong"
                      }`}
                    >
                      <MaterialCommunityIcons
                        name={opcion.icon}
                        size={20}
                        color={selected ? "#FFFFFF" : LoftColors.inkSecondary}
                      />
                      <Text
                        className={`text-base font-bold ml-2 ${
                          selected ? "text-white" : "text-ink"
                        }`}
                      >
                        {opcion.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>
      </View>

      {/* 2. Pareja (Padres) */}
      <View className="bg-surface p-4 rounded-2xl border-2 border-border-strong mb-5">
        <View className="flex-row items-center mb-3">
          <MaterialCommunityIcons
            name="heart-multiple"
            size={22}
            color={LoftColors.primary}
          />
          <Text className="text-lg font-extrabold text-ink ml-2">
            Pareja (Padres - opcional)
          </Text>
        </View>

        <View className="mb-3">
          <Pressable
            onPress={() => {
              setBusquedaPareja("");
              setModalParejasVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Elegir pareja registrada como padres"
            className={`p-4 min-h-[64px] rounded-xl border-2 flex-row items-center justify-between active:opacity-80 ${
              parejaCoincidente
                ? "bg-primary-soft border-primary"
                : "bg-canvas border-border-strong"
            }`}
          >
            <View className="flex-row items-center flex-1 min-w-0 pr-2">
              <View className="bg-surface w-11 h-11 rounded-xl items-center justify-center mr-3 border border-border-strong shrink-0">
                <MaterialCommunityIcons
                  name="heart-multiple"
                  size={24}
                  color={LoftColors.primary}
                />
              </View>
              <View className="flex-1 min-w-0">
                {parejaCoincidente ? (
                  <>
                    <Text className="text-ink font-extrabold text-lg">
                      {parejaCoincidente.jaula?.trim() || "Pareja seleccionada"}
                    </Text>
                    <Text className="text-male-ink font-bold text-sm mt-0.5">
                      Macho: {padreObj?.nombre || "—"} ({padreObj?.anillo || "—"})
                    </Text>
                    <Text className="text-female-ink font-bold text-sm">
                      Hembra: {madreObj?.nombre || "—"} ({madreObj?.anillo || "—"})
                    </Text>
                  </>
                ) : (
                  <>
                    <Text className="text-ink font-bold text-base">
                      Tocar para asignar Pareja...
                    </Text>
                    <Text className="text-ink-secondary text-sm">
                      Asigna Padre y Madre al mismo tiempo (
                      {parejasDisponibles.length}{" "}
                      {parejasDisponibles.length === 1
                        ? "disponible"
                        : "disponibles"}
                      )
                    </Text>
                  </>
                )}
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-down"
              size={26}
              color={LoftColors.inkSecondary}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={() => setMostrarSeleccionIndividual((prev) => !prev)}
          accessibilityRole="button"
          className="py-2.5 px-3 rounded-xl bg-surface-muted border border-border-strong flex-row items-center justify-between active:opacity-80"
        >
          <Text className="text-ink font-bold text-sm flex-1 pr-2">
            {mostrarSeleccionIndividual
              ? "Ocultar selección de Padre y Madre por separado"
              : "¿No están en Parejas? Elegir Padre o Madre por separado"}
          </Text>
          <MaterialCommunityIcons
            name={mostrarSeleccionIndividual ? "chevron-up" : "chevron-down"}
            size={22}
            color={LoftColors.ink}
          />
        </Pressable>

        {mostrarSeleccionIndividual && (
          <View className="mt-4 pt-4 border-t border-border-strong">
            <View className="mb-3.5">
              <Text className="text-base font-bold text-ink mb-1.5">
                Padre (Macho)
              </Text>
              <Pressable
                onPress={() => {
                  setTipoPadre("padre");
                  setBusquedaPadre("");
                  setModalPadresVisible(true);
                }}
                accessibilityRole="button"
                className="bg-canvas px-4 py-3.5 min-h-[56px] rounded-xl border-2 border-border-strong flex-row items-center justify-between active:bg-surface-muted"
              >
                <View className="flex-1 pr-2">
                  {padreObj ? (
                    <>
                      <Text className="text-ink font-bold text-lg">
                        {padreObj.nombre}
                      </Text>
                      <Text className="text-ink-secondary text-sm">
                        Anillo: {padreObj.anillo}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-ink-secondary text-base">
                      Tocar para elegir padre...
                    </Text>
                  )}
                </View>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={26}
                  color={LoftColors.inkSecondary}
                />
              </Pressable>
            </View>

            <View>
              <Text className="text-base font-bold text-ink mb-1.5">
                Madre (Hembra)
              </Text>
              <Pressable
                onPress={() => {
                  setTipoPadre("madre");
                  setBusquedaPadre("");
                  setModalPadresVisible(true);
                }}
                accessibilityRole="button"
                className="bg-canvas px-4 py-3.5 min-h-[56px] rounded-xl border-2 border-border-strong flex-row items-center justify-between active:bg-surface-muted"
              >
                <View className="flex-1 pr-2">
                  {madreObj ? (
                    <>
                      <Text className="text-ink font-bold text-lg">
                        {madreObj.nombre}
                      </Text>
                      <Text className="text-ink-secondary text-sm">
                        Anillo: {madreObj.anillo}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-ink-secondary text-base">
                      Tocar para elegir madre...
                    </Text>
                  )}
                </View>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={26}
                  color={LoftColors.inkSecondary}
                />
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* 3. Nota */}
      <View className="bg-surface p-4 rounded-2xl border-2 border-border-strong mb-5">
        <Text className="text-base font-bold text-ink mb-2">
          Nota (opcional)
        </Text>
        <Controller
          control={control}
          name="notas"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="bg-canvas px-4 py-3.5 rounded-xl border-2 border-border-strong text-ink text-base min-h-[110px]"
              placeholder="Ej: Premios, vuelos, carácter, observaciones..."
              placeholderTextColor={LoftColors.placeholder}
              value={value}
              onChangeText={onChange}
              multiline
              textAlignVertical="top"
              editable={!isSubmitting}
            />
          )}
        />
      </View>

      {/* 4. Fotos (opcional) */}
      <View className="bg-surface p-4 rounded-2xl border-2 border-border-strong mb-6">
        <Text className="text-base font-bold text-ink mb-3">
          Fotos de la Paloma ({fotos.length})
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row"
        >
          {fotos.map((uri, idx) => (
            <View key={idx} className="mr-3 relative">
              <Image
                source={{ uri }}
                className="w-32 h-32 rounded-2xl bg-surface-muted border-2 border-border-strong"
                resizeMode="cover"
                accessibilityLabel={`Foto ${idx + 1} seleccionada`}
              />
              <Pressable
                onPress={() => eliminarFoto(idx)}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel={`Quitar foto ${idx + 1}`}
                className="absolute top-1.5 right-1.5 bg-danger w-10 h-10 rounded-full items-center justify-center shadow"
              >
                <MaterialCommunityIcons name="close" size={22} color="#FFFFFF" />
              </Pressable>
            </View>
          ))}
          <Pressable
            onPress={seleccionarFotos}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Añadir fotos de la paloma"
            className="w-36 h-32 bg-primary-soft rounded-2xl justify-center items-center border-2 border-dashed border-primary px-3 active:opacity-80"
          >
            <MaterialCommunityIcons
              name="camera-plus-outline"
              size={34}
              color={LoftColors.primary}
            />
            <Text className="text-primary font-bold text-base mt-2 text-center">
              Añadir foto
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      {/* Botones Finales */}
      <View className="flex-row gap-3 mb-4">
        <Pressable
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/(tabs)");
            }
          }}
          disabled={isSubmitting}
          accessibilityRole="button"
          className="flex-1 bg-surface-muted border-2 border-border-strong min-h-[56px] rounded-2xl justify-center items-center active:opacity-80"
        >
          <Text className="text-center font-bold text-ink text-lg">
            Cancelar
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          accessibilityRole="button"
          className="flex-1 bg-primary active:bg-primary-dark min-h-[56px] rounded-2xl flex-row justify-center items-center shadow-sm"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <MaterialCommunityIcons
                name="content-save-outline"
                size={22}
                color="#FFFFFF"
              />
              <Text className="text-center font-bold text-white text-lg ml-2">
                Guardar
              </Text>
            </>
          )}
        </Pressable>
      </View>

      {/* Modal Selector de Catálogos (Asociaciones, Líneas, Colores) */}
      <CatalogoSelectorModal
        visible={catalogoActivo !== null}
        tipo={catalogoActivo || "asociaciones"}
        valorActual={
          catalogoActivo === "asociaciones"
            ? asociacionActual
            : catalogoActivo === "lineas"
              ? watch("linea") || ""
              : watch("color") || ""
        }
        onSelect={(item) => {
          if (catalogoActivo === "asociaciones") {
            aplicarAsociacionAlAnillo(item);
          } else if (catalogoActivo === "lineas") {
            setValue("linea", item.nombre, { shouldValidate: true });
          } else if (catalogoActivo === "colores") {
            setValue("color", item.nombre, { shouldValidate: true });
          }
        }}
        onClear={
          catalogoActivo === "asociaciones" ? quitarAsociacion : undefined
        }
        onClose={() => setCatalogoActivo(null)}
      />

      {/* Modal para seleccionar Pareja registrada */}
      <Modal
        visible={modalParejasVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalParejasVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-surface rounded-t-3xl max-h-[82%] border-t-2 border-border-strong">
            <View className="px-4 py-3.5 border-b-2 border-border-strong flex-row justify-between items-center gap-2">
              <Text
                className="text-xl font-extrabold text-ink flex-1 min-w-0"
                numberOfLines={1}
              >
                Elegir Pareja de Padres
              </Text>
              <Pressable
                onPress={() => setModalParejasVisible(false)}
                accessibilityRole="button"
                className="bg-surface-muted border-2 border-border-strong min-h-[44px] px-3 py-2 rounded-xl flex-row items-center shrink-0"
              >
                <MaterialCommunityIcons
                  name="close"
                  size={18}
                  color={LoftColors.ink}
                />
                <Text className="text-ink font-bold text-sm ml-1">Cerrar</Text>
              </Pressable>
            </View>

            <View className="px-4 pt-3 pb-2">
              <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[50px]">
                <MaterialCommunityIcons
                  name="magnify"
                  size={22}
                  color={LoftColors.inkSecondary}
                />
                <TextInput
                  className="flex-1 min-w-0 text-ink text-base ml-2 py-2"
                  placeholder="Buscar por jaula, anillo o nombre..."
                  placeholderTextColor={LoftColors.placeholder}
                  value={busquedaPareja}
                  onChangeText={setBusquedaPareja}
                />
              </View>
            </View>

            <ScrollView className="p-4">
              <Pressable
                onPress={() => {
                  setPadreSeleccionado(undefined);
                  setMadreSeleccionada(undefined);
                  setModalParejasVisible(false);
                }}
                accessibilityRole="button"
                className="p-4 mb-2.5 rounded-xl bg-surface-muted border border-border-strong flex-row items-center"
              >
                <MaterialCommunityIcons
                  name="close-circle-outline"
                  size={22}
                  color={LoftColors.inkSecondary}
                />
                <Text className="text-ink font-bold text-base ml-2.5">
                  Sin pareja / Quitar padres
                </Text>
              </Pressable>

              {parejasFiltradas.length === 0 ? (
                <View className="p-6 items-center">
                  <Text className="text-ink-secondary text-base text-center leading-6">
                    {parejasDisponibles.length === 0
                      ? "Todavía no tienes parejas registradas. Puedes crearlas en Registro de Parejas o elegir Padre y Madre por separado."
                      : "Ninguna pareja coincide con tu búsqueda."}
                  </Text>
                </View>
              ) : (
                parejasFiltradas.map((par, idx) => {
                  const m = palomas.find((p) => p.id === par.machoId);
                  const h = palomas.find((p) => p.id === par.hembraId);
                  const seleccionada = parejaCoincidente?.id === par.id;

                  return (
                    <Pressable
                      key={par.id}
                      onPress={() => {
                        setPadreSeleccionado(par.machoId);
                        setMadreSeleccionada(par.hembraId);
                        setModalParejasVisible(false);
                      }}
                      accessibilityRole="button"
                      className={`p-4 mb-3 rounded-2xl border-2 active:opacity-80 ${
                        seleccionada
                          ? "bg-primary-soft border-primary"
                          : "bg-canvas border-border-strong"
                      }`}
                    >
                      <View className="flex-row items-center justify-between mb-1.5">
                        <Text className="font-extrabold text-ink text-lg">
                          {par.jaula?.trim() || `Pareja #${idx + 1}`}
                        </Text>
                        <View
                          className={`px-2.5 py-0.5 rounded-full border ${
                            par.estado !== "separada"
                              ? "bg-emerald-100 border-emerald-300"
                              : "bg-amber-100 border-amber-300"
                          }`}
                        >
                          <Text
                            className={`text-xs font-bold ${
                              par.estado !== "separada"
                                ? "text-primary"
                                : "text-accent"
                            }`}
                          >
                            {par.estado !== "separada" ? "Activa" : "Separada"}
                          </Text>
                        </View>
                      </View>

                      <Text className="text-male-ink font-bold text-base">
                        Macho: {m?.nombre || "No encontrado"} ({m?.anillo || "—"})
                      </Text>
                      <Text className="text-female-ink font-bold text-base mt-0.5">
                        Hembra: {h?.nombre || "No encontrada"} ({h?.anillo || "—"})
                      </Text>
                    </Pressable>
                  );
                })
              )}
              <View className="h-12" />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal para seleccionar Padre o Madre */}
      <Modal
        visible={modalPadresVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalPadresVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-surface rounded-t-3xl max-h-[82%] border-t-2 border-border-strong">
            <View className="px-4 py-3.5 border-b-2 border-border-strong flex-row justify-between items-center gap-2">
              <Text
                className="text-xl font-extrabold text-ink flex-1 min-w-0"
                numberOfLines={1}
              >
                Elegir{" "}
                {tipoPadre === "padre" ? "Padre (Macho)" : "Madre (Hembra)"}
              </Text>
              <Pressable
                onPress={() => setModalPadresVisible(false)}
                accessibilityRole="button"
                className="bg-surface-muted border-2 border-border-strong min-h-[44px] px-3 py-2 rounded-xl flex-row items-center shrink-0"
              >
                <MaterialCommunityIcons
                  name="close"
                  size={18}
                  color={LoftColors.ink}
                />
                <Text className="text-ink font-bold text-sm ml-1">Cerrar</Text>
              </Pressable>
            </View>

            <View className="px-4 pt-3 pb-2">
              <View className="flex-row items-center bg-canvas border-2 border-border-strong rounded-xl px-3.5 min-h-[50px]">
                <MaterialCommunityIcons
                  name="magnify"
                  size={22}
                  color={LoftColors.inkSecondary}
                />
                <TextInput
                  className="flex-1 min-w-0 text-ink text-base ml-2 py-2"
                  placeholder="Buscar por anillo, línea o nombre..."
                  placeholderTextColor={LoftColors.placeholder}
                  value={busquedaPadre}
                  onChangeText={setBusquedaPadre}
                />
              </View>
            </View>

            <ScrollView className="p-4">
              <Pressable
                onPress={() => {
                  if (tipoPadre === "padre") {
                    setPadreSeleccionado(undefined);
                  } else {
                    setMadreSeleccionada(undefined);
                  }
                  setModalPadresVisible(false);
                }}
                accessibilityRole="button"
                className="p-4 mb-2.5 rounded-xl bg-surface-muted border border-border-strong flex-row items-center"
              >
                <MaterialCommunityIcons
                  name="close-circle-outline"
                  size={22}
                  color={LoftColors.inkSecondary}
                />
                <Text className="text-ink font-bold text-base ml-2.5">
                  Ninguno / Quitar selección
                </Text>
              </Pressable>

              {candidatosPadres.length === 0 ? (
                <Text className="text-ink-secondary text-base text-center py-6">
                  No hay {tipoPadre === "padre" ? "machos" : "hembras"}{" "}
                  disponibles.
                </Text>
              ) : (
                candidatosPadres.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => {
                      if (tipoPadre === "padre") {
                        setPadreSeleccionado(p.id);
                      } else {
                        setMadreSeleccionada(p.id);
                      }
                      setModalPadresVisible(false);
                    }}
                    accessibilityRole="button"
                    className="p-4 mb-2.5 rounded-xl bg-canvas border-2 border-border-strong active:bg-primary-soft"
                  >
                    <Text className="font-extrabold text-ink text-lg">
                      {p.nombre}
                    </Text>
                    <Text className="text-ink-secondary text-base mt-0.5">
                      Anillo: {p.anillo} • {p.linea || p.raza}
                    </Text>
                  </Pressable>
                ))
              )}
              <View className="h-12" />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};
