# pagina-web-de-compras-responsive

Tienda web sencilla y responsive de **Frescania** (Un mundo fresco), con las listas de precios 2026:

- **Microgreens** (50 g / 100 g)
- **Flores comestibles** (25 / 40 unidades; el Mix de Pétalos se vende por 20 g)
- **Baby leaves** (50 g / 100 g)

## Cómo funciona

- Todo está en un solo archivo, `index.html` (HTML, CSS y JavaScript sin dependencias). Las fotos de los productos están en `img/`.
- Puedes buscar productos, filtrar por categoría y añadirlos al carrito. El carrito se guarda en el navegador (`localStorage`).
- El pedido se envía por WhatsApp al número configurado en la constante `WHATSAPP` de `index.html`.
- El catálogo (nombres, precios, presentaciones, etiquetas) está en `productos.js`. Cada producto tiene un número fijo que define su id y su foto.
- El domicilio ($ 11.000) está en la constante `DOMICILIO` de `index.html` y se suma al total del pedido.

## Panel de administrador: prender y apagar productos

Abre **`admin.html`** (por ejemplo `https://juanpablo2027.github.io/pagina-web-de-compras-responsive/admin.html`).

- Entras con una **llave de acceso de GitHub** (fine-grained token) que solo tenga acceso a este repositorio con el permiso **Contents: Read and write**. El panel explica cómo crearla.
- Cada producto tiene un interruptor. Al pulsar **Guardar cambios**, el panel actualiza `disponibilidad.json` en este repositorio y GitHub Pages vuelve a publicar la tienda en 1–2 minutos.
- En **Disponible** escribes cuántos gramos (o unidades, en flores) tienes de cada producto. Vacío = sin límite. La tienda no deja pedir más que eso, deshabilita las presentaciones que no alcanzan y muestra “¡Últimos…!” cuando queda poco. Con menos de la presentación más pequeña, el producto sale como agotado.
- El inventario **no baja solo** con los pedidos (llegan por WhatsApp): actualízalo en el panel cuando confirmes o despaches.
- En la tienda, los productos apagados se muestran como **Agotado**, al final de su categoría, y no se pueden agregar al carrito. Si un cliente ya los tenía en su carrito, se quitan automáticamente.
- La llave se guarda solo en el navegador donde entras. Usa **Cerrar sesión** en equipos compartidos. Si alguien la obtiene, bórrala en GitHub (Settings → Developer settings → Personal access tokens) y crea otra.

## Verla en local

Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000
```

## Historial de pedidos (pestaña Pedidos del administrador)

- Lista de pedidos con filtros por periodo, estado y búsqueda (cliente, teléfono, producto o N°), resumen de ventas y detalle de cada pedido.
- Estados: Nuevo, Confirmado, Entregado y Cancelado.
- **Exportar**: Excel (.xlsx, con hojas “Pedidos” y “Detalle”) o CSV (separado por `;`, abre bien en Excel en español). Exporta lo que esté filtrado.
- **Por ahora muestra datos de ejemplo.** Falta conectar la base de datos donde la tienda guardará cada pedido; el código está en `admin-pedidos.js` (objeto `Fuente`).

