import { database } from "@/config/firebase";
import { CatalogoItem, Catalogos, TipoCatalogo } from "@/types";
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

const CATALOGOS_REF = "catalogos";

export const CATALOGOS_BASE: Record<TipoCatalogo, string[]> = {
  razas: ["Mensajera", "Buchona", "Carrier", "Fantail", "King", "Modena"],
  lineas: [
    "Janssen",
    "Van Loon",
    "Bricoux",
    "Meulemans",
    "Koopman",
    "Aarden",
    "De Klak",
    "Stichelbaut",
  ],
  colores: [
    "Azul barrado",
    "Azul escamado",
    "Rodado claro",
    "Rodado oscuro",
    "Rodado plata",
    "Blanco nevado",
    "Cenizo",
    "Pinta azul",
    "Rojo",
    "Negro",
  ],
};

const parseLista = (raw: any): CatalogoItem[] => {
  if (!raw || typeof raw !== "object") return [];
  return Object.keys(raw)
    .map((key) => ({
      id: key,
      nombre: typeof raw[key] === "string" ? raw[key] : raw[key]?.nombre || "",
    }))
    .filter((item) => item.nombre.trim().length > 0)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
};

export const catalogoService = {
  escucharCatalogos(
    callback: (catalogos: Catalogos) => void,
    onError?: (error: Error) => void,
  ): () => void {
    const catalogosRef = ref(database, CATALOGOS_REF);

    onValue(
      catalogosRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          callback({
            razas: parseLista(data.razas),
            lineas: parseLista(data.lineas),
            colores: parseLista(data.colores),
          });
        } else {
          callback({ razas: [], lineas: [], colores: [] });
        }
      },
      (error) => {
        console.warn("No se pudo leer /catalogos en Firebase:", error.message);
        onError?.(error);
      },
    );

    return () => off(catalogosRef);
  },

  async inicializarSiVacios(): Promise<void> {
    const snapshot = await get(ref(database, CATALOGOS_REF));
    if (snapshot.exists()) return;

    const tipos: TipoCatalogo[] = ["razas", "lineas", "colores"];
    const now = new Date().toISOString();
    for (const tipo of tipos) {
      for (const nombre of CATALOGOS_BASE[tipo]) {
        const itemRef = push(ref(database, `${CATALOGOS_REF}/${tipo}`));
        await set(itemRef, {
          nombre,
          createdAt: now,
        });
      }
    }
  },

  async agregarItem(tipo: TipoCatalogo, nombre: string): Promise<CatalogoItem> {
    const limpio = nombre.trim();
    const itemRef = push(ref(database, `${CATALOGOS_REF}/${tipo}`));
    await set(itemRef, {
      nombre: limpio,
      createdAt: new Date().toISOString(),
    });
    return { id: itemRef.key || "", nombre: limpio };
  },

  async actualizarItem(
    tipo: TipoCatalogo,
    id: string,
    nombre: string,
  ): Promise<void> {
    const limpio = nombre.trim();
    await update(ref(database, `${CATALOGOS_REF}/${tipo}/${id}`), {
      nombre: limpio,
      updatedAt: new Date().toISOString(),
    });
  },

  async eliminarItem(tipo: TipoCatalogo, id: string): Promise<void> {
    await remove(ref(database, `${CATALOGOS_REF}/${tipo}/${id}`));
  },
};
