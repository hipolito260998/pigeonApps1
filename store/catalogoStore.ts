import { Catalogos } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface CatalogoStore {
  razas: Catalogos["razas"];
  lineas: Catalogos["lineas"];
  colores: Catalogos["colores"];
  setCatalogos: (catalogos: Catalogos) => void;
}

export const useCatalogoStore = create<CatalogoStore>()(
  persist(
    (set) => ({
      razas: [],
      lineas: [],
      colores: [],
      setCatalogos: (catalogos) =>
        set({
          razas: catalogos.razas,
          lineas: catalogos.lineas,
          colores: catalogos.colores,
        }),
    }),
    {
      name: "pigeon-catalogos-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        razas: state.razas,
        lineas: state.lineas,
        colores: state.colores,
      }),
    },
  ),
);
