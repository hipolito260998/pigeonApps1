export interface Vacuna {
  id: string;
  nombre: string;
  fecha: Date;
  proximaVacunacion?: Date;
  notas?: string;
}

export interface Paloma {
  id: string;
  nombre: string;
  anillo: string;
  asociacion?: string;
  asociacionSiglas?: string;
  anio?: string;
  raza: string;
  linea?: string;
  sexo: "macho" | "hembra";
  fechaNacimiento: Date;
  color: string;
  padreId?: string;
  madreId?: string;
  vacunas: Vacuna[];
  notas?: string;
  foto?: string;
  fotos?: string[];
  estado:
    | "activa"
    | "vendida"
    | "prestada"
    | "extraviada"
    | "fallecida"
    | "retirada";
  createdAt: Date;
  updatedAt: Date;
}

export interface PalomaConPadres extends Paloma {
  padre?: Paloma | null;
  madre?: Paloma | null;
  hijos: Paloma[];
}

export interface ArbolGenealogico {
  paloma: Paloma;
  padre?: ArbolGenealogico;
  madre?: ArbolGenealogico;
  hijos: ArbolGenealogico[];
}

export type RolUsuario = "master" | "admin" | "usuario";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  role?: RolUsuario;
  palomas: string[]; // IDs de palomas
  createdAt: Date;
}

export interface UsuarioResumen {
  id: string;
  nombre: string;
  email: string;
  role: RolUsuario;
  bloqueado?: boolean;
  fechaRegistro?: string;
  totalPalomas: number;
}

export type TipoCatalogo = "asociaciones" | "lineas" | "colores";

export interface CatalogoItem {
  id: string;
  nombre: string;
  siglas?: string;
}

export interface Catalogos {
  asociaciones: CatalogoItem[];
  lineas: CatalogoItem[];
  colores: CatalogoItem[];
}

export interface Pareja {
  id: string;
  machoId: string;
  hembraId: string;
  jaula?: string;
  notas?: string;
  fechaEmparejamiento: Date;
  estado: "activa" | "separada";
  createdAt: Date;
  updatedAt: Date;
}
