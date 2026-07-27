import {
  ErrorRed,
  ErrorHTTP,
  ErrorTiempoEspera,
  ErrorDatosInvalidos,
} from "../errors/ApiErrors";
import type { Usuario, UsuarioApiRaw } from "../models/Usuario";

const URL_API = "https://jsonplaceholder.typicode.com/users";
const TIMEOUT_MS = 5000;

function esUsuarioRawValido(obj: unknown): obj is UsuarioApiRaw {
  if (typeof obj !== "object" || obj === null) return false;
  const u = obj as Record<string, unknown>;
  return (
    typeof u.id === "number" &&
    typeof u.name === "string" &&
    typeof u.username === "string" &&
    typeof u.email === "string" &&
    typeof u.phone === "string" &&
    typeof u.website === "string"
  );
}

function transformarUsuario(raw: UsuarioApiRaw): Usuario {
  return {
    id: raw.id,
    nombre: raw.name,
    usuario: raw.username,
    correo: raw.email,
    telefono: raw.phone,
    sitioWeb: raw.website,
    ciudad: raw.address?.city ?? "N/D",
    empresa: raw.company?.name ?? "N/D",
  };
}

export async function obtenerUsuarios(
  urlOverride?: string,
  timeoutMsOverride?: number
): Promise<Usuario[]> {
  const url = urlOverride ?? URL_API;
  const timeoutMs = timeoutMsOverride ?? TIMEOUT_MS;

  const controlador = new AbortController();
  const idTimeout = setTimeout(() => controlador.abort(), timeoutMs);

  let respuesta: Response;
  try {
    respuesta = await fetch(url, { signal: controlador.signal });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ErrorTiempoEspera(
        `La petición a ${url} superó el tiempo de espera de ${timeoutMs} ms`
      );
    }
    
    throw new ErrorRed(
      `No se pudo establecer conexión con ${url}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      error
    );
  } finally {
    clearTimeout(idTimeout);
  }

  if (!respuesta.ok) {
    throw new ErrorHTTP(
      respuesta.status,
      `La API respondió con un error al consultar ${url}`
    );
  }

  let datos: unknown;
  try {
    datos = await respuesta.json();
  } catch (error) {
    throw new ErrorDatosInvalidos(
      "La respuesta de la API no es un JSON válido"
    );
  }

  if (!Array.isArray(datos)) {
    throw new ErrorDatosInvalidos(
      "Se esperaba un arreglo de usuarios y la API devolvió otra cosa"
    );
  }

  const usuariosValidos = datos.filter(esUsuarioRawValido) as UsuarioApiRaw[];
  if (usuariosValidos.length === 0) {
    throw new ErrorDatosInvalidos(
      "Ningun registro de la respuesta tiene la estructura esperada"
    );
  }

  return usuariosValidos.map(transformarUsuario);
}
