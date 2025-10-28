// server.js
// 1) IMPORTACIONES BÁSICAS
import express from "express";   // Framework web para crear el servidor
import cors from "cors";         // Middleware para permitir peticiones desde otros orígenes (CORS)
import librosRouter from "./routes/libros.routes.js"; // Rutas de la entidad "libros"

// 2) CONFIGURACIÓN INICIAL
const app = express();                 // Creamos la app de Express
const PORT = process.env.PORT || 3000; // Puerto del servidor (3000 por defecto)

// 3) MIDDLEWARES GLOBALES
app.use(cors()); // 3.1) CORS: permite peticiones desde cualquier origen

// 3.2) Parseo de JSON: permite leer req.body como objeto JS cuando mandamos JSON
app.use(express.json());

// 4) RUTAS
// 4.1) Ruta informativa de la API (página de bienvenida) solo funciona si clicas en el puerto directamente
app.get("/", (req, res) => {
  res.json({
    mensaje: "API de Libros 📚",
    version: "1.0.0",
    endpoints: {
      libros: "/api/libros"
    }
  });
});

// 4.2) Montamos las rutas de la entidad "libros" bajo /api/libros
app.use("/api/libros", librosRouter);

// 5) MANEJO DE ERRORES Y 404
// 5.1) Si ninguna ruta respondió, devolvemos 404 (no encontrado)
app.use((req, res) => {
  res.status(404).json({
    error: "Recurso no encontrado",
    ruta: req.originalUrl
  });
});

// 5.2) Middleware de errores (cualquier error que ocurra en las rutas)
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).json({
    error: "Error interno del servidor",
    mensaje: err.message
  });
});

// 6) ARRANQUE DEL SERVIDOR
app.listen(PORT, () => {
  console.log(`✅ Servidor listo en http://localhost:${PORT}`);
});
