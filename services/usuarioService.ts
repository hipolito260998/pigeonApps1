import { database } from "@/config/firebase";
import { RolUsuario, UsuarioResumen } from "@/types";
import { off, onValue, ref, remove, set } from "firebase/database";

const ordenRol: Record<RolUsuario, number> = {
  master: 0,
  admin: 1,
  usuario: 2,
};

export const usuarioService = {
  escucharUsuarios(
    callback: (usuarios: UsuarioResumen[]) => void,
    onError?: (error: Error) => void,
  ): () => void {
    const usersRef = ref(database, "users");

    onValue(
      usersRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          callback([]);
          return;
        }
        const data = snapshot.val();
        const lista: UsuarioResumen[] = Object.keys(data)
          .map((uid) => {
            const raw = data[uid] || {};
            const rolVal = raw.role;
            const role: RolUsuario =
              rolVal === "master"
                ? "master"
                : rolVal === "admin"
                  ? "admin"
                  : "usuario";
            const totalPalomas =
              raw.palomas && typeof raw.palomas === "object"
                ? Object.keys(raw.palomas).length
                : 0;

            return {
              id: uid,
              nombre: raw.nombre || "Sin nombre",
              email: raw.email || "Sin correo",
              role,
              bloqueado: Boolean(raw.bloqueado),
              fechaRegistro: raw.fechaRegistro,
              totalPalomas,
            };
          })
          .sort((a, b) => {
            const diffRol = ordenRol[a.role] - ordenRol[b.role];
            if (diffRol !== 0) return diffRol;
            return a.nombre.localeCompare(b.nombre, "es");
          });

        callback(lista);
      },
      (error) => {
        console.warn("No se pudo leer /users en Firebase:", error.message);
        onError?.(error);
      },
    );

    return () => off(usersRef);
  },

  async cambiarRol(uid: string, nuevoRol: RolUsuario): Promise<void> {
    await set(ref(database, `users/${uid}/role`), nuevoRol);
  },

  async cambiarBloqueo(uid: string, bloqueado: boolean): Promise<void> {
    await set(ref(database, `users/${uid}/bloqueado`), bloqueado);
  },

  async eliminarDatosUsuario(uid: string): Promise<void> {
    await remove(ref(database, `users/${uid}`));
  },
};
