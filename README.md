# pagina-web-de-compras-responsive

Tienda web sencilla y responsive de **Frescania** (Un mundo fresco), hecha con las listas de precios 2024:

- **Microgreens** (50 g / 100 g)
- **Flores comestibles** (25 / 40 unidades)
- **Baby leaves** (50 g / 100 g)

## Cómo funciona

- Todo está en un solo archivo, `index.html` (HTML, CSS y JavaScript sin dependencias). Las fotos de los productos están en `img/`.
- Puedes buscar productos, filtrar por categoría y añadirlos al carrito. El carrito se guarda en el navegador (`localStorage`).
- El pedido se envía por WhatsApp al número configurado en la constante `WHATSAPP` de `index.html`.

## Verla en local

Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000
```
