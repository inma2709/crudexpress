// routes/libros.routes.js
// -------------------------------------------------------------
// Capa de RUTAS (R): “mapa” que dice qué función del CONTROLADOR
// se ejecuta para cada URL + método HTTP.
// Se monta en server.js como: app.use("/api/libros", router)
// Por eso aquí las rutas empiezan en "/" (el prefijo lo pone server.js).
// -------------------------------------------------------------

import { Router } from "express";

// Importamos SOLO las funciones que existen en el controlador mínimo
import {
  listarLibros,   // GET   /api/libros
  obtenerLibro,   // GET   /api/libros/:id
  crearLibro,     // POST  /api/libros
  actualizarLibro,// PUT   /api/libros/:id
  eliminarLibro   // DELETE /api/libros/:id
} from "../controllers/libros.controller.js";

// 1) Creamos un router “mini-app” especializado en /api/libros
const router = Router();

/* 2) Definimos las rutas CRUD básicas
   - GET    /           → lista todos los libros
   - GET    /:id        → obtiene 1 libro por id
   - POST   /           → crea libro
   - PUT    /:id        → actualiza libro
   - DELETE /:id        → elimina libro
*/
router.get("/", listarLibros);
router.get("/:id", obtenerLibro);
router.post("/", crearLibro);
router.put("/:id", actualizarLibro);
router.delete("/:id", eliminarLibro);

// 3) Exportamos el router para usarlo en server.js
export default router;

/* -------------------------------------------------------------
Notas didácticas
- Router: es un “mini-servidor” de Express para un área concreta de la API.
- El prefijo /api/libros NO se repite aquí; se añade en server.js al montar:
    app.use("/api/libros", rutasLibros)
- El parámetro :id en "/:id" captura valores dinámicos (p. ej. /api/libros/7),
  y llega al controlador en req.params.id
- El parseo del JSON del body lo hace Express en server.js con:
    app.use(express.json())
  (si lo quitas, req.body llegará undefined)
- El 404 y el manejo de errores es mejor centralizarlos en server.js
  para TODA la app (no duplicarlos aquí).
-------------------------------------------------------------- */
