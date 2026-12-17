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

export const ASOCIACIONES_BASE: { nombre: string; siglas: string }[] = [
  { nombre: "Federación Colombófila Mexicana", siglas: "FCM" },
  { nombre: "Asociación Colombófila de Jalisco", siglas: "ACJ" },
  { nombre: "Club Colombófilo Guadalajara", siglas: "CCG" },
];

export const CATALOGOS_BASE: Record<"lineas" | "colores", string[]> = {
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
    .map((key) => {
      const entry = raw[key];
      if (typeof entry === "string") {
        return { id: key, nombre: entry };
      }
      return {
        id: key,
        nombre: entry?.nombre || "",
        siglas: entry?.siglas ? String(entry.siglas).toUpperCase() : undefined,
      };
    })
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
            asociaciones: parseLista(data.asociaciones),
            lineas: parseLista(data.lineas),
            colores: parseLista(data.colores),
          });
        } else {
          callback({ asociaciones: [], lineas: [], colores: [] });
        }
      },
      (error) => {
        console.warn("No se pudo leer /catalogos en Firebase:", error.message);
        onError?.(error);
      },
    );

    return () => off(catalogosRef);
  },

  async inicializarSiVacios(tipoEspecifico?: TipoCatalogo): Promise<void> {
    const now = new Date().toISOString();
    const tipos: TipoCatalogo[] = tipoEspecifico
      ? [tipoEspecifico]
      : ["asociaciones", "lineas", "colores"];

    for (const tipo of tipos) {
      const snap = await get(ref(database, `${CATALOGOS_REF}/${tipo}`));
      if (snap.exists()) continue;

      if (tipo === "asociaciones") {
        for (const asoc of ASOCIACIONES_BASE) {
          const itemRef = push(ref(database, `${CATALOGOS_REF}/asociaciones`));
          await set(itemRef, {
            nombre: asoc.nombre,
            siglas: asoc.siglas,
            createdAt: now,
          });
        }
      } else {
        for (const nombre of CATALOGOS_BASE[tipo]) {
          const itemRef = push(ref(database, `${CATALOGOS_REF}/${tipo}`));
          await set(itemRef, {
            nombre,
            createdAt: now,
          });
        }
      }
    }
  },

  async agregarItem(
    tipo: TipoCatalogo,
    nombre: string,
    siglas?: string,
  ): Promise<CatalogoItem> {
    const limpio = nombre.trim();
    const siglasLimpias = siglas?.trim().toUpperCase();
    const itemRef = push(ref(database, `${CATALOGOS_REF}/${tipo}`));
    const payload: Record<string, any> = {
      nombre: limpio,
      createdAt: new Date().toISOString(),
    };
    if (tipo === "asociaciones" && siglasLimpias) {
      payload.siglas = siglasLimpias;
    }
    await set(itemRef, payload);
    return {
      id: itemRef.key || "",
      nombre: limpio,
      ...(siglasLimpias ? { siglas: siglasLimpias } : {}),
    };
  },

  async actualizarItem(
    tipo: TipoCatalogo,
    id: string,
    nombre: string,
    siglas?: string,
  ): Promise<void> {
    const limpio = nombre.trim();
    const payload: Record<string, any> = {
      nombre: limpio,
      updatedAt: new Date().toISOString(),
    };
    if (tipo === "asociaciones") {
      payload.siglas = siglas?.trim().toUpperCase() || "";
    }
    await update(ref(database, `${CATALOGOS_REF}/${tipo}/${id}`), payload);
  },

  async eliminarItem(tipo: TipoCatalogo, id: string): Promise<void> {
    await remove(ref(database, `${CATALOGOS_REF}/${tipo}/${id}`));
  },
};
