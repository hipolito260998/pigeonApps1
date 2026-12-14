import { LoftColors } from "@/constants/theme";
import { usePalomaStore } from "@/store/palomaStore";
import { Paloma } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

interface ArbolGenealogicoPalomaProps {
  palomaId: string;
}

const LINE_COLOR = "#8C8575"; // Tono grafito cálido de alto contraste sobre papel marfil
const LINE_THICKNESS = 3;

const obtenerAnio = (paloma: Paloma): string => {
  if (paloma.anio) return String(paloma.anio);
  if (!paloma.fechaNacimiento) return "";
  const d = new Date(paloma.fechaNacimiento);
  return Number.isNaN(d.getTime()) ? "" : String(d.getFullYear());
};

interface PedigreeCardProps {
  paloma?: Paloma;
  rol: string;
  sexoEsperado?: "macho" | "hembra";
  destacada?: boolean;
  compacta?: boolean;
  onPress?: (id: string) => void;
  onAssignMissing?: () => void;
}

const PedigreeCard: React.FC<PedigreeCardProps> = ({
  paloma,
  rol,
  sexoEsperado,
  destacada = false,
  compacta = false,
  onPress,
  onAssignMissing,
}) => {
  if (!paloma) {
    const esMacho = sexoEsperado === "macho";
    return (
      <Pressable
        onPress={onAssignMissing}
        disabled={!onAssignMissing}
        accessibilityRole={onAssignMissing ? "button" : "text"}
        className={`rounded-2xl border-2 border-dashed border-border-strong bg-canvas/80 justify-center ${
          compacta ? "w-[215px] p-3 min-h-[86px]" : "w-[225px] p-3.5 min-h-[100px]"
        } ${onAssignMissing ? "active:opacity-75" : ""}`}
      >
        <View className="flex-row items-center mb-1">
          {sexoEsperado && (
            <MaterialCommunityIcons
              name={esMacho ? "gender-male" : "gender-female"}
              size={16}
              color={LoftColors.inkSecondary}
            />
          )}
          <Text className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary ml-1">
            {rol}
          </Text>
        </View>
        <Text className="text-base font-bold text-ink-secondary italic">
          Sin registrar
        </Text>
        {onAssignMissing && (
          <Text className="text-xs font-bold text-primary mt-1">
            Tocar para editar
          </Text>
        )}
      </Pressable>
    );
  }

  const esMacho = paloma.sexo === "macho";
  const anio = obtenerAnio(paloma);
  const subtitulo = [paloma.raza, paloma.linea].filter(Boolean).join(" • ");

  return (
    <Pressable
      onPress={() => onPress?.(paloma.id)}
      disabled={destacada || !onPress}
      accessibilityRole={destacada ? "text" : "button"}
      accessibilityLabel={`${rol}: ${paloma.nombre}, anillo ${paloma.anillo}`}
      className={`rounded-2xl border-2 overflow-hidden shadow-sm ${
        compacta ? "w-[215px] min-h-[86px]" : "w-[225px] min-h-[100px]"
      } ${
        destacada
          ? "bg-primary-soft border-primary"
          : esMacho
            ? "bg-surface border-blue-400 active:bg-male-bg"
            : "bg-surface border-pink-400 active:bg-female-bg"
      }`}
    >
      {/* Franja superior semántica por rol/sexo */}
      <View
        className={`px-3 py-1.5 flex-row items-center justify-between ${
          destacada
            ? "bg-primary"
            : esMacho
              ? "bg-male-bg border-b border-blue-200"
              : "bg-female-bg border-b border-pink-200"
        }`}
      >
        <View className="flex-row items-center flex-1 pr-1">
          <MaterialCommunityIcons
            name={esMacho ? "gender-male" : "gender-female"}
            size={16}
            color={
              destacada
                ? "#FFFFFF"
                : esMacho
                  ? LoftColors.maleInk
                  : LoftColors.femaleInk
            }
          />
          <Text
            className={`text-xs font-extrabold uppercase tracking-wider ml-1 ${
              destacada
                ? "text-white"
                : esMacho
                  ? "text-male-ink"
                  : "text-female-ink"
            }`}
            numberOfLines={1}
          >
            {rol}
          </Text>
        </View>
        {!destacada && (
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={esMacho ? LoftColors.maleInk : LoftColors.femaleInk}
          />
        )}
      </View>

      {/* Cuerpo de la tarjeta */}
      <View className={compacta ? "p-3" : "p-3.5"}>
        <View className="flex-row items-center flex-wrap gap-1.5 mb-1">
          <View className="bg-accent-soft border border-amber-400 px-2 py-0.5 rounded-md">
            <Text className="text-sm font-extrabold text-ink">
              {paloma.anillo}
            </Text>
          </View>
          {anio ? (
            <Text className="text-xs font-bold text-ink-secondary">
              ({anio})
            </Text>
          ) : null}
        </View>

        <Text
          className="text-base font-extrabold text-ink leading-5"
          numberOfLines={1}
        >
          {paloma.nombre}
        </Text>

        {subtitulo ? (
          <Text
            className="text-sm text-ink-secondary font-medium mt-0.5"
            numberOfLines={1}
          >
            {subtitulo}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

/**
 * Conector visual tipo llave (bracket) que une 1 nodo a la izquierda
 * con 2 ramas (superior e inferior) a la derecha con líneas limpias.
 */
const BracketConnector: React.FC<{
  leftNode: React.ReactNode;
  topBranch: React.ReactNode;
  bottomBranch: React.ReactNode;
}> = ({ leftNode, topBranch, bottomBranch }) => {
  return (
    <View className="flex-row items-center">
      {/* Nodo izquierdo */}
      {leftNode}

      {/* Línea horizontal saliendo del nodo izquierdo */}
      <View
        style={{
          width: 18,
          height: LINE_THICKNESS,
          backgroundColor: LINE_COLOR,
        }}
      />

      {/* Columna derecha con dos ramas conectadas por barra vertical continua */}
      <View>
        {/* Rama superior (línea vertical desde el centro hacia abajo) */}
        <View className="flex-row items-center">
          <View
            style={{
              width: 22,
              alignSelf: "stretch",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                top: "50%",
                bottom: 0,
                width: LINE_THICKNESS,
                backgroundColor: LINE_COLOR,
              }}
            />
            <View
              style={{
                height: LINE_THICKNESS,
                width: "100%",
                backgroundColor: LINE_COLOR,
              }}
            />
          </View>
          <View className="py-2">{topBranch}</View>
        </View>

        {/* Rama inferior (línea vertical desde arriba hasta el centro) */}
        <View className="flex-row items-center">
          <View
            style={{
              width: 22,
              alignSelf: "stretch",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: "50%",
                width: LINE_THICKNESS,
                backgroundColor: LINE_COLOR,
              }}
            />
            <View
              style={{
                height: LINE_THICKNESS,
                width: "100%",
                backgroundColor: LINE_COLOR,
              }}
            />
          </View>
          <View className="py-2">{bottomBranch}</View>
        </View>
      </View>
    </View>
  );
};

export const ArbolGenealogicoPaloma: React.FC<ArbolGenealogicoPalomaProps> = ({
  palomaId,
}) => {
  const obtenerArbolGenealogico = usePalomaStore(
    (state) => state.obtenerArbolGenealogico,
  );

  const arbol = useMemo(
    () => obtenerArbolGenealogico(palomaId),
    [obtenerArbolGenealogico, palomaId],
  );

  const handlePalomaPress = (id: string) => {
    router.push({
      pathname: "/paloma/[id]",
      params: { id },
    });
  };

  const handleEditarPaloma = (id: string) => {
    router.push(`/paloma/editar/${id}` as any);
  };

  if (!arbol || !arbol.paloma) {
    return (
      <View className="bg-danger-soft p-4 rounded-2xl border-2 border-red-300">
        <Text className="text-danger text-base font-bold text-center">
          No se pudo cargar el pedigrí de esta paloma.
        </Text>
      </View>
    );
  }

  const { paloma, padre, madre, hijos } = arbol;

  const padrePaloma = padre?.paloma;
  const madrePaloma = madre?.paloma;

  const abueloPaterno = padre?.padre?.paloma;
  const abuelaPaterna = padre?.madre?.paloma;
  const abueloMaterno = madre?.padre?.paloma;
  const abuelaMaterna = madre?.madre?.paloma;

  const tienePadres = Boolean(padrePaloma || madrePaloma);
  const tieneAbuelos = Boolean(
    abueloPaterno || abuelaPaterna || abueloMaterno || abuelaMaterna,
  );

  const ramaPaterna = tieneAbuelos ? (
    <BracketConnector
      leftNode={
        <PedigreeCard
          paloma={padrePaloma}
          rol="Padre"
          sexoEsperado="macho"
          onPress={handlePalomaPress}
          onAssignMissing={() => handleEditarPaloma(paloma.id)}
        />
      }
      topBranch={
        <PedigreeCard
          paloma={abueloPaterno}
          rol="Abuelo Paterno"
          sexoEsperado="macho"
          compacta
          onPress={handlePalomaPress}
          onAssignMissing={
            padrePaloma ? () => handleEditarPaloma(padrePaloma.id) : undefined
          }
        />
      }
      bottomBranch={
        <PedigreeCard
          paloma={abuelaPaterna}
          rol="Abuela Paterna"
          sexoEsperado="hembra"
          compacta
          onPress={handlePalomaPress}
          onAssignMissing={
            padrePaloma ? () => handleEditarPaloma(padrePaloma.id) : undefined
          }
        />
      }
    />
  ) : (
    <PedigreeCard
      paloma={padrePaloma}
      rol="Padre"
      sexoEsperado="macho"
      onPress={handlePalomaPress}
      onAssignMissing={() => handleEditarPaloma(paloma.id)}
    />
  );

  const ramaMaterna = tieneAbuelos ? (
    <BracketConnector
      leftNode={
        <PedigreeCard
          paloma={madrePaloma}
          rol="Madre"
          sexoEsperado="hembra"
          onPress={handlePalomaPress}
          onAssignMissing={() => handleEditarPaloma(paloma.id)}
        />
      }
      topBranch={
        <PedigreeCard
          paloma={abueloMaterno}
          rol="Abuelo Materno"
          sexoEsperado="macho"
          compacta
          onPress={handlePalomaPress}
          onAssignMissing={
            madrePaloma ? () => handleEditarPaloma(madrePaloma.id) : undefined
          }
        />
      }
      bottomBranch={
        <PedigreeCard
          paloma={abuelaMaterna}
          rol="Abuela Materna"
          sexoEsperado="hembra"
          compacta
          onPress={handlePalomaPress}
          onAssignMissing={
            madrePaloma ? () => handleEditarPaloma(madrePaloma.id) : undefined
          }
        />
      }
    />
  ) : (
    <PedigreeCard
      paloma={madrePaloma}
      rol="Madre"
      sexoEsperado="hembra"
      onPress={handlePalomaPress}
      onAssignMissing={() => handleEditarPaloma(paloma.id)}
    />
  );

  return (
    <View className="bg-surface rounded-3xl p-5 border-2 border-border-strong shadow-sm">
      {/* Encabezado del Pedigrí */}
      <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-border-strong">
        <View className="flex-row items-center flex-1">
          <View className="bg-primary-soft p-2.5 rounded-xl mr-3 border border-emerald-300">
            <MaterialCommunityIcons
              name="family-tree"
              size={24}
              color={LoftColors.primary}
            />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-extrabold text-ink">
              Árbol Genealógico (Pedigrí)
            </Text>
            <Text className="text-sm text-ink-secondary">
              Toca cualquier paloma del diagrama para abrir su ficha
            </Text>
          </View>
        </View>
      </View>

      {/* Leyenda rápida de colores + guía de desplazamiento */}
      <View className="flex-row flex-wrap items-center justify-between gap-2 mb-4">
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center">
            <View className="w-3.5 h-3.5 rounded-full bg-male-ink mr-1.5" />
            <Text className="text-sm font-bold text-ink-secondary">Macho</Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-3.5 h-3.5 rounded-full bg-female-ink mr-1.5" />
            <Text className="text-sm font-bold text-ink-secondary">Hembra</Text>
          </View>
        </View>

        {tienePadres && (
          <View className="bg-surface-muted px-3 py-1 rounded-full border border-border-strong flex-row items-center">
            <MaterialCommunityIcons
              name="gesture-swipe-horizontal"
              size={16}
              color={LoftColors.ink}
            />
            <Text className="text-xs font-bold text-ink ml-1.5">
              Desliza horizontal para ver ramas
            </Text>
          </View>
        )}
      </View>

      {/* Diagrama Visual de Ramas (Cuadro de Pedigrí Izquierda -> Derecha) */}
      {tienePadres ? (
        <View className="bg-canvas rounded-2xl border-2 border-border-strong p-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            contentContainerStyle={{ paddingRight: 16, paddingVertical: 4 }}
          >
            <View>
              {/* Encabezados de Generaciones */}
              <View className="flex-row items-center mb-3">
                <View className="w-[225px]">
                  <Text className="text-xs font-extrabold uppercase tracking-wider text-primary">
                    1. Ejemplar Actual
                  </Text>
                </View>
                <View style={{ width: 40 }} />
                <View className="w-[225px]">
                  <Text className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
                    2. Padres
                  </Text>
                </View>
                {tieneAbuelos && (
                  <>
                    <View style={{ width: 40 }} />
                    <View className="w-[215px]">
                      <Text className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
                        3. Abuelos
                      </Text>
                    </View>
                  </>
                )}
              </View>

              {/* Ramas Conectadas */}
              <BracketConnector
                leftNode={
                  <PedigreeCard
                    paloma={paloma}
                    rol="Ejemplar Actual"
                    destacada
                  />
                }
                topBranch={ramaPaterna}
                bottomBranch={ramaMaterna}
              />
            </View>
          </ScrollView>
        </View>
      ) : (
        <View className="bg-canvas p-5 rounded-2xl border-2 border-border-strong items-center">
          <PedigreeCard paloma={paloma} rol="Ejemplar Actual" destacada />
          <Text className="text-base text-ink-secondary text-center mt-4 leading-6">
            Esta paloma aún no tiene padres asignados para dibujar sus ramas.
            Puedes asignarle una{" "}
            <Text className="font-bold text-ink">Pareja</Text> tocando{" "}
            <Text className="font-bold text-primary">Editar</Text> arriba.
          </Text>
        </View>
      )}

      {/* Rama de Descendencia / Hijos */}
      {hijos.length > 0 && (
        <View className="mt-6 pt-5 border-t-2 border-border-strong">
          <View className="flex-row items-center mb-3">
            <MaterialCommunityIcons
              name="source-branch"
              size={22}
              color={LoftColors.primary}
            />
            <Text className="text-lg font-extrabold text-ink ml-2">
              Descendencia / Hijos ({hijos.length})
            </Text>
          </View>

          <View className="pl-2">
            {hijos.map((hijo, index) => {
              const esUltimo = index === hijos.length - 1;
              const esMachoHijo = hijo.paloma.sexo === "macho";
              const anioHijo = obtenerAnio(hijo.paloma);

              return (
                <View key={hijo.paloma.id} className="flex-row items-center">
                  {/* Tronco vertical y rama horizontal hacia cada hijo */}
                  <View
                    style={{
                      width: 24,
                      alignSelf: "stretch",
                      justifyContent: "center",
                    }}
                  >
                    <View
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: esUltimo ? "50%" : 0,
                        width: LINE_THICKNESS,
                        backgroundColor: LINE_COLOR,
                      }}
                    />
                    <View
                      style={{
                        height: LINE_THICKNESS,
                        width: "100%",
                        backgroundColor: LINE_COLOR,
                      }}
                    />
                  </View>

                  <Pressable
                    onPress={() => handlePalomaPress(hijo.paloma.id)}
                    accessibilityRole="button"
                    className={`flex-1 my-1.5 p-3.5 rounded-2xl border-2 flex-row items-center justify-between active:opacity-80 ${
                      esMachoHijo
                        ? "bg-male-bg border-blue-300"
                        : "bg-female-bg border-pink-300"
                    }`}
                  >
                    <View className="flex-1 pr-2">
                      <View className="flex-row flex-wrap items-center gap-2 mb-1">
                        <View className="bg-accent-soft border border-amber-400 px-2.5 py-0.5 rounded-md">
                          <Text className="text-sm font-extrabold text-ink">
                            Anillo: {hijo.paloma.anillo}
                          </Text>
                        </View>
                        <View className="flex-row items-center">
                          <MaterialCommunityIcons
                            name={esMachoHijo ? "gender-male" : "gender-female"}
                            size={16}
                            color={
                              esMachoHijo
                                ? LoftColors.maleInk
                                : LoftColors.femaleInk
                            }
                          />
                          <Text
                            className={`text-sm font-bold ml-0.5 ${
                              esMachoHijo ? "text-male-ink" : "text-female-ink"
                            }`}
                          >
                            {esMachoHijo ? "Hijo" : "Hija"}
                          </Text>
                        </View>
                        {anioHijo ? (
                          <Text className="text-sm font-bold text-ink-secondary">
                            • {anioHijo}
                          </Text>
                        ) : null}
                      </View>
                      <Text className="text-base font-extrabold text-ink">
                        {hijo.paloma.nombre}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={22}
                      color={LoftColors.inkSecondary}
                    />
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};
