// controllers/libros.controller.js
// ------------------------------------------------------------
// Este archivo forma parte de la capa "Controladores" (C de MVC).
// Su misión: recibir la petición HTTP (req), coordinar la lógica,
// llamar al MODELO (leer/guardar) y devolver una respuesta (res).
// ------------------------------------------------------------

import { leerLibros, guardarLibros, nuevoId } from "../models/libros.model.js";

// GET /api/libros  → Listar todos los libros
export async function listarLibros(req, res, next) {
  try {
    // 1) Pedimos los datos al MODELO (acceso a disco JSON)
    const libros = await leerLibros();

    // 2) Devolvemos la lista como JSON (200 OK por defecto)
    res.json(libros);
  } catch (error) {
    // 3) Si algo falla, delegamos el error al middleware de errores
    next(error);
  }
}

// GET /api/libros/:id  → Obtener un libro por su id
export async function obtenerLibro(req, res, next) {
  try {
    // 1) Extraemos el id de la URL: /api/libros/123
    const { id } = req.params;

    // 2) Cargamos todos los libros y buscamos el que tenga ese id
    const libros = await leerLibros();
    const libro = libros.find(l => String(l.id) === String(id));

    // 3) Si no existe, respondemos 404 (no encontrado)
    if (!libro) return res.status(404).json({ error: "Libro no encontrado" });

    // 4) Si existe, lo devolvemos
    res.json(libro);
  } catch (error) {
    next(error);
  }
}

// POST /api/libros  → Crear un nuevo libro
export async function crearLibro(req, res, next) {
  try {
    // 1) Tomamos datos del cuerpo de la petición (enviados por Axios/Fetch)
    //    Usamos "desestructuración" con un valor por defecto (|| {}):
    //    si req.body fuese undefined, evitamos que falle la desestructuración.
    const { titulo, autor, anio } = req.body || {};

    // 2) Validación mínima: título y autor son obligatorios
    if (!titulo || !autor) {
      return res
        .status(400) // 400 = Bad Request
        .json({ error: "Faltan campos obligatorios: titulo y autor" });
    }

    // 3) Cargamos la lista actual, creamos un objeto libro con id nuevo
    const libros = await leerLibros();
    const nuevo = {
      id: nuevoId(libros),             // Calcula el siguiente id (max + 1)
      titulo: String(titulo).trim(),   // trim() quita espacios al inicio/fin
      autor:  String(autor).trim(),
      // Si "anio" viene vacío (""), guardamos "", si viene algo, lo convertimos a Number
      anio:   anio !== undefined && anio !== null && anio !== "" ? Number(anio) : ""
    };

    // 4) Añadimos el nuevo libro y persistimos la lista en el JSON
    libros.push(nuevo);
    await guardarLibros(libros);

    // 5) Respondemos con 201 (creado) y el libro creado
    res.status(201).json(nuevo);
  } catch (error) {
    next(error);
  }
}

// PUT /api/libros/:id  → Actualizar (parcial) un libro
export async function actualizarLibro(req, res, next) {
  try {
    // 1) Obtenemos el id de la URL y los posibles campos a actualizar del body
    const { id } = req.params;
    const { titulo, autor, anio } = req.body || {};

    // 2) Cargamos todos los libros y buscamos el índice del libro a editar
    const libros = await leerLibros();
    const idx = libros.findIndex(l => String(l.id) === String(id));

    // 3) Si no existe, 404
    if (idx === -1) return res.status(404).json({ error: "Libro no encontrado" });

    // 4) Partimos del libro actual y solo sobreescribimos los campos que lleguen
    //    (actualización "parcial": si un campo no viene, no lo tocamos)
    const actual = { ...libros[idx] };

    if (titulo !== undefined) actual.titulo = String(titulo).trim();
    if (autor  !== undefined) actual.autor  = String(autor).trim();
    if (anio   !== undefined) actual.anio   = anio !== "" ? Number(anio) : "";

    // 5) Guardamos el libro actualizado en el array y persistimos la lista
    libros[idx] = actual;
    await guardarLibros(libros);

    // 6) Devolvemos el libro ya actualizado
    res.json(actual);
  } catch (error) {
    next(error);
  }
}

// DELETE /api/libros/:id  → Eliminar un libro
export async function eliminarLibro(req, res, next) {
  try {
    // 1) Tomamos el id de la URL
    const { id } = req.params;

    // 2) Leemos todos los libros y buscamos el índice del que hay que borrar
    const libros = await leerLibros();
    const idx = libros.findIndex(l => String(l.id) === String(id));

    // 3) Si no existe, 404
    if (idx === -1) return res.status(404).json({ error: "Libro no encontrado" });

    // 4) Quitamos 1 elemento en la posición idx y guardamos el que fue eliminado
    const [eliminado] = libros.splice(idx, 1);

    // 5) Persistimos la nueva lista (sin ese libro)
    await guardarLibros(libros);

    // 6) Confirmamos la eliminación
    res.json({ ok: true, eliminado });
  } catch (error) {
    next(error);
  }
}
