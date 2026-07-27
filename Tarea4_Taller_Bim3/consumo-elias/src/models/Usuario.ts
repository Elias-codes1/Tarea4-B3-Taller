  export interface Usuario {
    id: number;
    nombre: string;
    usuario: string;
    correo: string;
    telefono: string;
    sitioWeb: string;
    ciudad: string;
    empresa: string;
  }

  export interface UsuarioApiRaw {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string;
    website: string;
    address?: {
      city?: string;
    };
    company?: {
      name?: string;
    };
  }
  export interface ResultadoPersistido {
    metadata: {
      fuente: string;
      fechaConsulta: string;
      totalRegistros: number;
      tiemposMs: {
        peticion: number;
        procesamiento: number;
        guardado: number;
        total: number;
      };
    };
    usuarios: Usuario[];
  }
