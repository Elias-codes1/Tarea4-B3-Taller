import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ErrorPersistencia } from "../errors/ApiErrors";
import type { ResultadoPersistido } from "../models/Usuario";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RUTA_SALIDA = path.join(__dirname, "..", "data", "usuarios.json");

export async function guardarResultado(
  resultado: ResultadoPersistido
): Promise<string> {
  try {
    await fs.mkdir(path.dirname(RUTA_SALIDA), { recursive: true });
    await fs.writeFile(
      RUTA_SALIDA,
      JSON.stringify(resultado, null, 2),
      "utf-8"
    );
    return RUTA_SALIDA;
  } catch (error) {
    throw new ErrorPersistencia(
      `No se pudo guardar el archivo en ${RUTA_SALIDA}`,
      error
    );
  }
}
