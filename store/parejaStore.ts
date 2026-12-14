import { Pareja } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface ParejaStore {
  parejas: Pareja[];
  cargando: boolean;
  error: string | null;

  setParejas: (parejas: Pareja[]) => void;
  setCargando: (cargando: boolean) => void;
  setError: (error: string | null) => void;
}

export const useParejaStore = create<ParejaStore>()(
  persist(
    (set) => ({
      parejas: [],
      cargando: false,
      error: null,

      setParejas: (parejas) => set({ parejas }),
      setCargando: (cargando) => set({ cargando }),
      setError: (error) => set({ error }),
    }),
    {
      name: "pigeon-parejas-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ parejas: state.parejas }),
    },
  ),
);
