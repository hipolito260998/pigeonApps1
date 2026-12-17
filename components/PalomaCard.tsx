import { LoftColors } from "@/constants/theme";
import { Paloma } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import React from "react";
import { Image, Pressable, Text, View } from "react-native";

interface PalomaCardProps {
  paloma: Paloma;
  onPress: (paloma: Paloma) => void;
}

const getEstadoBadge = (estado: Paloma["estado"]) => {
  switch (estado) {
    case "activa":
      return {
        label: "Activa",
        bg: "bg-emerald-100 border-emerald-300",
        text: "text-primary",
      };
    case "vendida":
      return {
        label: "Vendida",
        bg: "bg-blue-100 border-blue-300",
        text: "text-male-ink",
      };
    case "prestada":
      return {
        label: "Prestada",
        bg: "bg-purple-100 border-purple-300",
        text: "text-purple-800",
      };
    case "extraviada":
      return {
        label: "Extraviada",
        bg: "bg-orange-100 border-orange-300",
        text: "text-orange-800",
      };
    case "fallecida":
      return {
        label: "Fallecida",
        bg: "bg-red-100 border-red-300",
        text: "text-danger",
      };
    case "retirada":
      return {
        label: "Retirada",
        bg: "bg-amber-100 border-amber-300",
        text: "text-accent",
      };
    default:
      return {
        label: estado,
        bg: "bg-surface-muted border-border-strong",
        text: "text-ink",
      };
  }
};

const obtenerAnio = (paloma: Paloma) => {
  if (paloma.anio) return String(paloma.anio);
  if (!paloma.fechaNacimiento) return "—";
  const fechaNac = new Date(paloma.fechaNacimiento);
  return Number.isNaN(fechaNac.getTime()) ? "—" : String(fechaNac.getFullYear());
};

export const PalomaCard: React.FC<PalomaCardProps> = ({ paloma, onPress }) => {
  const esMacho = paloma.sexo === "macho";
  const estado = getEstadoBadge(paloma.estado);
  const fotoPrincipal =
    paloma.fotos && paloma.fotos.length > 0 ? paloma.fotos[0] : paloma.foto;
  const totalVacunas = paloma.vacunas?.length || 0;
  const lineaTexto = paloma.linea?.trim() || paloma.raza?.trim() || "—";
  const anioTexto = obtenerAnio(paloma);

  return (
    <Pressable
      onPress={() => onPress(paloma)}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${paloma.nombre}, anillo ${paloma.anillo}, ${esMacho ? "macho" : "hembra"}`}
      className="bg-surface rounded-2xl p-4 mb-4 border-2 border-border-strong shadow-sm active:bg-surface-muted"
    >
      <View className="flex-row items-start">
        {/* Foto o Emblema */}
        {fotoPrincipal ? (
          <Image
            source={{ uri: fotoPrincipal }}
            className="w-16 h-16 rounded-2xl bg-surface-muted border-2 border-border-strong mr-3 shrink-0"
            resizeMode="cover"
            accessibilityLabel={`Foto de ${paloma.nombre}`}
          />
        ) : (
          <View
            className={`w-16 h-16 rounded-2xl justify-center items-center mr-3 border-2 shrink-0 ${
              esMacho
                ? "bg-male-bg border-blue-300"
                : "bg-female-bg border-pink-300"
            }`}
          >
            <MaterialCommunityIcons
              name="bird"
              size={32}
              color={esMacho ? LoftColors.maleInk : LoftColors.femaleInk}
            />
          </View>
        )}

        {/* Datos Principales */}
        <View className="flex-1 min-w-0">
          <View className="flex-row items-start justify-between gap-2 mb-1.5">
            <Text
              className="text-lg font-extrabold text-ink flex-1 min-w-0 leading-6"
              numberOfLines={2}
            >
              {paloma.nombre}
            </Text>
            <View
              className={`px-2.5 py-0.5 rounded-full border shrink-0 ${estado.bg}`}
            >
              <Text className={`text-xs font-bold ${estado.text}`}>
                {estado.label}
              </Text>
            </View>
          </View>

          {/* Anillo destacado en tono latón/oro */}
          <View className="flex-row flex-wrap items-center gap-2 mb-2">
            <View className="bg-accent-soft border border-amber-400 px-3 py-1 rounded-lg flex-row items-center">
              <MaterialCommunityIcons
                name="tag-outline"
                size={16}
                color={LoftColors.accent}
              />
              <Text className="text-ink font-extrabold text-base ml-1.5 tracking-wide">
                {paloma.anillo}
              </Text>
            </View>

            <View
              className={`px-2.5 py-1 rounded-lg border flex-row items-center ${
                esMacho
                  ? "bg-male-bg border-blue-300"
                  : "bg-female-bg border-pink-300"
              }`}
            >
              <MaterialCommunityIcons
                name={esMacho ? "gender-male" : "gender-female"}
                size={16}
                color={esMacho ? LoftColors.maleInk : LoftColors.femaleInk}
              />
              <Text
                className={`text-sm font-bold ml-1 ${
                  esMacho ? "text-male-ink" : "text-female-ink"
                }`}
              >
                {esMacho ? "Macho" : "Hembra"}
              </Text>
            </View>
          </View>

          {/* Línea y Color */}
          <Text className="text-base text-ink-secondary font-medium leading-6">
            <Text className="font-bold text-ink">Línea: </Text>
            {lineaTexto}
            {"  •  "}
            <Text className="font-bold text-ink">Color: </Text>
            {paloma.color}
          </Text>
        </View>
      </View>

      {/* Pie de tarjeta: Año, Vacunas y Acceso claro */}
      <View className="mt-3.5 pt-3 border-t border-border-strong flex-row items-center justify-between flex-wrap gap-2">
        <View className="flex-row items-center flex-wrap gap-3">
          <View className="flex-row items-center">
            <MaterialCommunityIcons
              name="calendar"
              size={18}
              color={LoftColors.inkSecondary}
            />
            <Text className="text-base text-ink-secondary font-bold ml-1.5">
              Año: {anioTexto}
            </Text>
          </View>

          <View className="flex-row items-center">
            <MaterialCommunityIcons
              name="needle"
              size={18}
              color={totalVacunas > 0 ? LoftColors.primary : LoftColors.inkSecondary}
            />
            <Text
              className={`text-base font-bold ml-1.5 ${
                totalVacunas > 0 ? "text-primary" : "text-ink-secondary"
              }`}
            >
              {totalVacunas === 0
                ? "Sin vacunas"
                : totalVacunas === 1
                  ? "1 vacuna"
                  : `${totalVacunas} vacunas`}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center">
          <Text className="text-primary font-bold text-base mr-0.5">
            Ver ficha
          </Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={22}
            color={LoftColors.primary}
          />
        </View>
      </View>
    </Pressable>
  );
};
