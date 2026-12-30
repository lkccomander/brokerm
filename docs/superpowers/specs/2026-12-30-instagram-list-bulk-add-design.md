# Diseño: agregar varios reels al inicio de `lista.md`

## Objetivo

Agregar al thumbnailer una sección para pegar uno o varios códigos de reels de Instagram, convertirlos al enlace Markdown usado por `project-brain/lista.md`, insertarlos al inicio y mostrar la lista antes y después del cambio.

## Alcance

- La interfaz estará en `resultados.html`, dentro de una nueva sección de lista.
- El usuario pegará un código por línea; se aceptará una barra final opcional.
- Cada código se convertirá a:

  `[https://www.instagram.com/brokermike.cr/reel/<codigo>/](https://www.instagram.com/brokermike.cr/reel/<codigo>/)`

- Los nuevos items se insertarán al inicio, conservando el orden de entrada.
- Los códigos repetidos que ya estén en `lista.md` se omitirán y se reportarán.
- La interfaz mostrará el total actual, los items agregados, los duplicados omitidos y el total resultante.
- La lista actualizada resaltará en naranja los items recién agregados.

## Arquitectura y archivos

- `tools/instagram-thumbnailer/app.py`
  - Añadir funciones pequeñas para normalizar entradas, leer la lista Markdown y escribirla de forma atómica.
  - Añadir un endpoint `POST /api/priority-list-items` que reciba `{ "items": ["...", "..."] }`.
  - Responder con `currentItems`, `updatedItems`, `addedItems`, `duplicateItems`, `currentCount` y `updatedCount`.
  - Mantener `lista.md` como única fuente persistente y no modificar el contenido si no hay items nuevos.

- `tools/instagram-thumbnailer/static/resultados.html`
  - Añadir una sección con textarea multilinea, contador de items actuales, botón de guardado, estado y dos paneles: “Lista actual” y “Lista actualizada”.

- `tools/instagram-thumbnailer/static/results.js`
  - Parsear líneas no vacías, invocar el endpoint, mostrar los resultados y marcar `addedItems` como nuevos.
  - Mantener el comportamiento existente de resultados y lista prioritaria.

- `tools/instagram-thumbnailer/static/styles.css`
  - Añadir estilos acotados para la sección, los items nuevos en naranja y el estado de duplicados.

- `project-brain/lista.md`
  - Archivo de datos actualizado en tiempo de ejecución; no se cambiará durante la implementación.

## Flujo

1. El usuario pega códigos en el textarea.
2. El cliente elimina líneas vacías y envía los códigos al servidor.
3. El servidor normaliza cada código, construye el enlace canónico y elimina duplicados dentro de la entrada.
4. El servidor compara contra los enlaces existentes mediante el código normalizado.
5. Los nuevos enlaces se anteponen a la lista existente.
6. El servidor escribe el contenido completo mediante archivo temporal y reemplazo.
7. El cliente renderiza la lista original y la resultante; los nuevos items llevan la clase naranja.

## Validación y errores

- Rechazar entradas que no sean códigos válidos de Instagram Reel.
- Devolver error claro si `lista.md` no existe o no se puede escribir.
- Mantener la codificación UTF-8 y un salto de línea final.
- No realizar solicitudes a Instagram: esta operación solo manipula los enlaces y el archivo local.
- Probar función de normalización, inserción al inicio, deduplicación, conteos y escritura atómica.
- Probar el flujo HTTP y la interacción de la interfaz con Playwright, incluyendo varios códigos y resaltado naranja.

## Fuera de alcance

- No cambiar el formato de los items existentes.
- No reordenar items antiguos.
- No agregar autenticación ni edición/borrado individual de items.
