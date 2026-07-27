import { obtenerUsuarios } from "./service/UsuarioService";
import { guardarResultado } from "./utils/Persistencia";
import { ErrorAplicacion } from "./errors/ApiErrors";
import type { ResultadoPersistido } from "./models/Usuario";

async function main(): Promise<void> {
  const argumentos = process.argv.slice(2);
  const urlInvalida = argumentos.includes("--url-invalida")
    ? "https://api-que-no-existe-123456.invalid/usuarios"
    : undefined;
  const timeoutSimulado = argumentos.includes("--timeout-simulado")
    ? 1 
    : undefined;

  console.log("== Consumo de API pública y persistencia en JSON ==");
  const t0 = Date.now();

  try {
    console.log("[1/3] Realizando petición a la API...");
    const usuarios = await obtenerUsuarios(urlInvalida, timeoutSimulado);
    const t1 = Date.now();
    console.log(
      `[1/3] Petición completada. ${usuarios.length} registros recibidos (${
        t1 - t0
      } ms).`
    );

    console.log("[2/3] Procesando y preparando datos para guardar...");
    const resultado: ResultadoPersistido = {
      metadata: {
        fuente: "https://jsonplaceholder.typicode.com/users",
        fechaConsulta: new Date().toISOString(),
        totalRegistros: usuarios.length,
        tiemposMs: {
          peticion: t1 - t0,
          procesamiento: 0, 
          guardado: 0,
          total: 0,
        },
      },
      usuarios,
    };
    const t2 = Date.now();
    resultado.metadata.tiemposMs.procesamiento = t2 - t1;
    console.log(`[2/3] Procesamiento completado (${t2 - t1} ms).`);

    console.log("[3/3] Guardando archivo JSON...");
    const ruta = await guardarResultado(resultado);
    const t3 = Date.now();
    resultado.metadata.tiemposMs.guardado = t3 - t2;
    resultado.metadata.tiemposMs.total = t3 - t0;
    
    await guardarResultado(resultado);
    console.log(`[3/3] Archivo guardado en: ${ruta} (${t3 - t2} ms).`);

    console.log("\n--- Resumen de tiempos ---");
    console.log(`Petición a la API:      ${resultado.metadata.tiemposMs.peticion} ms`);
    console.log(`Procesamiento de datos: ${resultado.metadata.tiemposMs.procesamiento} ms`);
    console.log(`Guardado en JSON:       ${resultado.metadata.tiemposMs.guardado} ms`);
    console.log(`Tiempo total:           ${resultado.metadata.tiemposMs.total} ms`);
    console.log("\nEjecución finalizada con éxito.");
  } catch (error) {
    const tError = Date.now();
    if (error instanceof ErrorAplicacion) {
      console.error(`\n[ERROR] Tipo: ${error.tipo}`);
      console.error(`[ERROR] Mensaje: ${error.message}`);
    } else {
      console.error(`\n[ERROR] Tipo: ErrorDesconocido`);
      console.error(
        `[ERROR] Mensaje: ${error instanceof Error ? error.message : String(error)}`
      );
    }
    console.error(`[ERROR] Tiempo transcurrido antes de fallar: ${tError - t0} ms`);
    process.exitCode = 1;
  }
}

main();
