// ============================================================
// script.js - Integrado con etcd watcher
// ============================================================

// Mostrar imagen del DataFrame
function mostrarImagen(){
    const imagen = document.getElementById("imagenDataframe");
    const placeholder = document.getElementById("textoPlaceholder");

    imagen.style.display = "block";
    placeholder.style.display = "none";
}

// Cargar datos desde JSON (generado por el watcher de Python)
async function cargarDatos() {
    const estado = document.getElementById("estado");
    
    try {
        // Agregamos timestamp para evitar caché del navegador
        const respuesta = await fetch('datos_heroes.json?t=' + new Date().getTime());
        
        if (!respuesta.ok) {
            throw new Error(HTTP ${respuesta.status}: ${respuesta.statusText});
        }
        
        const datos = await respuesta.json();
        
        // Manejar caso de array vacío
        if (!datos || datos.length === 0) {
            estado.innerHTML = "<em style='color:#777'>No hay héroes activos actualmente</em>";
            return;
        }
        
        actualizarInterfaz(datos);
        estado.innerHTML = "<span style='color:#28a745'>✓ Datos actualizados</span>";
        
    } catch (error) {
        console.error("❌ Error cargando datos:", error);
        estado.innerHTML = <span style='color:#dc3545'>⚠ Error: ${error.message}</span>;
    }
}

// Mostrar los datos en forma de tabla (COMPATIBLE con tu HTML existente)
function actualizarInterfaz(datos) {
    const contenedor = document.getElementById("contenedorDatos");

    // Validar que tenemos datos
    if (!datos || !Array.isArray(datos)) {
        contenedor.innerHTML = "<p style='color:#dc3545'>Formato de datos no reconocido</p>";
        return;
    }

    // Construir tabla dinámica: detecta automáticamente las columnas
    let html = "<table><thead><tr>";
    
    // Obtener todas las posibles columnas de todos los héroes
    const columnas = new Set();
    datos.forEach(heroe => {
        if (heroe && typeof heroe === 'object') {
            Object.keys(heroe).forEach(key => columnas.add(key));
        }
    });
    
    // Si no hay columnas, usar por defecto
    if (columnas.size === 0) {
        columnas.add('nombre');
        columnas.add('poder');
        columnas.add('nivel');
    }
    
    // Crear headers
    columnas.forEach(col => {
        html += <th>${col.charAt(0).toUpperCase() + col.slice(1)}</th>;
    });
    html += "</tr></thead><tbody>";

    // Crear filas de datos
    datos.forEach(heroe => {
        html += "<tr>";
        columnas.forEach(col => {
            const valor = heroe && heroe[col] !== undefined ? heroe[col] : '-';
            html += <td>${valor}</td>;
        });
        html += "</tr>";
    });

    html += "</tbody></table>";
    contenedor.innerHTML = html;
}

// Cargar datos al iniciar la página
document.addEventListener('DOMContentLoaded', () => {
    console.log("🚀 Página de Pandas + etcd cargada");
    cargarDatos(); // Carga inicial
});

// Actualización automática cada 2 segundos
setInterval(cargarDatos, 2000);