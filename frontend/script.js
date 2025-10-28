// frontend/script.js (versión mínima + comentada)
const API = "http://localhost:3000/api/libros"; // ← ajusta el puerto si tu back usa 3001
const lista = document.getElementById("lista");
const estado = document.getElementById("estado");
const tpl = document.getElementById("tpl-item");

// 1) CREAR libro (formulario)
document.getElementById("form-crear").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);

  // Leemos los campos del form
  const titulo = (fd.get("titulo") || "").trim();
  const autor  = (fd.get("autor")  || "").trim();
  const anio   = fd.get("anio");

  // Validación mínima en el cliente
  if (!titulo || !autor) {
    pintarEstado("❌ Título y autor son obligatorios", "error");
    return;
  }

  // Cuerpo de la petición
  const nuevo = {
    titulo,
    autor,
    anio: anio ? Number(anio) : "" // si viene vacío, guardamos cadena vacía (como en el back)
  };

  try {
    pintarEstado("⏳ Creando libro...");
    await axios.post(API, nuevo, { headers: { "Content-Type": "application/json" } });
    e.target.reset();
    pintarEstado("✅ Libro creado");
    cargar(); // recargamos la lista
  } catch (error) {
    // Si el back envía { error: "..." } lo intentamos mostrar; si no, mensaje genérico
    const msg = error.response?.data?.error || error.message || "Error al crear";
    pintarEstado(`❌ ${msg}`, "error");
  }
});

// 2) CARGAR toda la lista
async function cargar() {
  try {
    pintarEstado("⏳ Cargando libros...");
    const { data: libros } = await axios.get(API);
    lista.innerHTML = ""; // limpiamos la UL
    if (!Array.isArray(libros) || libros.length === 0) {
      pintarEstado("📖 Lista vacía. ¡Crea tu primer libro!", "info");
      return;
    }
    libros.forEach(pintarItem);
    pintarEstado(""); // limpiamos estado
  } catch (error) {
    const msg = error.response?.data?.error || error.message || "Error al cargar";
    pintarEstado(`❌ ${msg}`, "error");
  }
}

// 3) Pintar UN elemento de la lista (con botones Guardar/Borrar) clonan la lista si creas un nuevo libro
function pintarItem(libro) {
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.dataset.id = libro.id;

  // Inputs editables
  const inpTitulo = node.querySelector(".titulo");
  const inpAutor  = node.querySelector(".autor");
  const inpAnio   = node.querySelector(".anio");

  inpTitulo.value = libro.titulo || "";
  inpAutor.value  = libro.autor  || "";
  inpAnio.value   = libro.anio   || "";

  // GUARDAR cambios (PUT parcial)
  node.querySelector(".guardar").addEventListener("click", async () => {
    const titulo = inpTitulo.value.trim();
    const autor  = inpAutor.value.trim();
    const anio   = inpAnio.value;

    if (!titulo || !autor) {
      pintarEstado("❌ Título y autor son obligatorios", "error");
      return;
    }

    const body = {
      titulo,
      autor,
      anio: anio ? Number(anio) : ""
    };

    try {
      pintarEstado("⏳ Guardando...");
      await axios.put(`${API}/${libro.id}`, body, { headers: { "Content-Type": "application/json" } });
      pintarEstado("💾 Cambios guardados", "success");
      cargar();
    } catch (error) {
      const msg = error.response?.data?.error || error.message || "Error al guardar";
      pintarEstado(`❌ ${msg}`, "error");
    }
  });

  // BORRAR libro
  node.querySelector(".borrar").addEventListener("click", async () => {
    if (!confirm(`¿Eliminar "${libro.titulo}"?`)) return;

    try {
      pintarEstado("⏳ Eliminando...");
      await axios.delete(`${API}/${libro.id}`);
      pintarEstado("🗑️ Libro eliminado", "success");
      cargar();
    } catch (error) {
      const msg = error.response?.data?.error || error.message || "Error al eliminar";
      pintarEstado(`❌ ${msg}`, "error");
    }
  });

  lista.appendChild(node);
}

// 4) Utilidad para mostrar mensajes al usuario
function pintarEstado(msg, tipo = "") {
  estado.textContent = msg;
  estado.className = "estado"; // resetea clases

  // Color rápido según tipo (sin depender de CSS extra)
  const colores = {
    success: "#10b981", // verde
    error:   "#ef4444", // rojo
    loading: "#f59e0b", // ámbar
    info:    "#3b82f6"  // azul
  };
  estado.style.color = colores[tipo] || "#444";

  // Ocultar el mensaje a los 4s (menos cuando está "cargando")
  if (msg && tipo !== "loading") {
    setTimeout(() => {
      if (estado.textContent === msg) {
        estado.textContent = "";
        estado.style.color = "#444";
      }
    }, 4000);
  }
}

// 5) Arrancar
document.addEventListener("DOMContentLoaded", cargar);
