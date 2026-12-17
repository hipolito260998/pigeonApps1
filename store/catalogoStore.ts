import { Catalogos } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface CatalogoStore {
  asociaciones: Catalogos["asociaciones"];
  lineas: Catalogos["lineas"];
  colores: Catalogos["colores"];
  setCatalogos: (catalogos: Catalogos) => void;
}

export const useCatalogoStore = create<CatalogoStore>()(
  persist(
    (set) => ({
      asociaciones: [],
      lineas: [],
      colores: [],
      setCatalogos: (catalogos) =>
        set({
          asociaciones: catalogos.asociaciones || [],
          lineas: catalogos.lineas || [],
          colores: catalogos.colores || [],
        }),
    }),
    {
      name: "pigeon-catalogos-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        asociaciones: state.asociaciones,
        lineas: state.lineas,
        colores: state.colores,
      }),
    },
  ),
);
