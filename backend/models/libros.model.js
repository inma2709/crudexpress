import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import path from "path";


const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUTA_ARCHIVO = path.join(__dirname, "..", "data", "libros.json");

export async function leerLibros() {
  try {
    const texto = await readFile(RUTA_ARCHIVO, { encoding: "utf8" });
    return JSON.parse(texto);
    //Convierte un texto (contenido del archivo) en un objeto o array usable por JS.
  } catch (err) {
    if (err.code === "ENOENT") {
      await guardarLibros([]);
      return [];
    }
    throw err;
  }
}

export async function guardarLibros(lista) {
  // Guardamos con sangría para que sea legible
  const texto = JSON.stringify(lista, null, 2);
  await writeFile(RUTA_ARCHIVO, texto, { encoding: "utf8" });
}

export function nuevoId(lista) {
  const max = lista.reduce((m, l) => Math.max(m, Number(l.id) || 0), 0);
  return max + 1;
}
