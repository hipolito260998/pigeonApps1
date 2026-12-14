import { database } from "@/config/firebase";
import { Pareja } from "@/types";
import {
  get,
  off,
  onValue,
  push,
  ref,
  remove,
  set,
  update,
} from "firebase/database";

const PAREJAS_REF = "parejas";

const parsearPareja = (key: string, raw: any): Pareja => ({
  ...raw,
  id: key,
  estado: raw.estado || "activa",
  fechaEmparejamiento: raw.fechaEmparejamiento
    ? new Date(raw.fechaEmparejamiento)
    : new Date(),
  createdAt: raw.createdAt ? new Date(raw.createdAt) : new Date(),
  updatedAt: raw.updatedAt ? new Date(raw.updatedAt) : new Date(),
});

export const parejaService = {
  async obtenerParejas(userId: string): Promise<Pareja[]> {
    try {
      const snapshot = await get(ref(database, `users/${userId}/${PAREJAS_REF}`));
      if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.keys(data).map((key) => parsearPareja(key, data[key]));
      }
      return [];
    } catch (error) {
      console.error("Error obteniendo parejas:", error);
      throw error;
    }
  },

  async crearPareja(
    userId: string,
    pareja: Omit<Pareja, "id">,
  ): Promise<Pareja> {
    try {
      const newParejaRef = push(ref(database, `users/${userId}/${PAREJAS_REF}`));
      const payload: Record<string, any> = {
        machoId: pareja.machoId,
        hembraId: pareja.hembraId,
        estado: pareja.estado || "activa",
        fechaEmparejamiento: pareja.fechaEmparejamiento.toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (pareja.jaula?.trim()) payload.jaula = pareja.jaula.trim();
      if (pareja.notas?.trim()) payload.notas = pareja.notas.trim();

      await set(newParejaRef, payload);
      return {
        ...pareja,
        id: newParejaRef.key || "",
      };
    } catch (error) {
      console.error("Error creando pareja:", error);
      throw error;
    }
  },

  async actualizarPareja(userId: string, pareja: Pareja): Promise<void> {
    try {
      const parejaRef = ref(
        database,
        `users/${userId}/${PAREJAS_REF}/${pareja.id}`,
      );
      const payload: Record<string, any> = {
        machoId: pareja.machoId,
        hembraId: pareja.hembraId,
        estado: pareja.estado || "activa",
        jaula: pareja.jaula?.trim() || null,
        notas: pareja.notas?.trim() || null,
        fechaEmparejamiento: new Date(pareja.fechaEmparejamiento).toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await update(parejaRef, payload);
    } catch (error) {
      console.error("Error actualizando pareja:", error);
      throw error;
    }
  },

  async eliminarPareja(userId: string, parejaId: string): Promise<void> {
    try {
      await remove(ref(database, `users/${userId}/${PAREJAS_REF}/${parejaId}`));
    } catch (error) {
      console.error("Error eliminando pareja:", error);
      throw error;
    }
  },

  escucharParejas(
    userId: string,
    callback: (parejas: Pareja[]) => void,
  ): () => void {
    const parejasRef = ref(database, `users/${userId}/${PAREJAS_REF}`);

    onValue(parejasRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const parejas = Object.keys(data)
          .map((key) => parsearPareja(key, data[key]))
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
        callback(parejas);
      } else {
        callback([]);
      }
    });

    return () => off(parejasRef);
  },
};
