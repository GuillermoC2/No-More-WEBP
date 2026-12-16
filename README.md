# <img src="extension/icons/icon-48.png" width="32" alt=""> NoMoreWEBP

Extensión de navegador que añade **Download no WEBP** al menú de clic derecho de las imágenes. Las descarga en PNG (por defecto) o JPG, nunca en WEBP.

| PNG, tema claro | JPG, tema oscuro |
| :---: | :---: |
| <img src="docs/popup-png.png" width="340" alt="Popup de opciones con PNG seleccionado"> | <img src="docs/popup-jpg.png" width="340" alt="Popup de opciones con JPG seleccionado, calidad y color de fondo"> |

## Instalación

### 1. Descarga el proyecto

Pulsa **Code → Download ZIP** en esta página y descomprime el archivo en una carpeta que no vayas a borrar: el navegador carga la extensión desde ahí.

O con Git:

```sh
git clone https://github.com/GuillermoC2/No-More-WEBP.git
```

### 2. Cárgala en el navegador

**Chrome, Edge, Brave, Opera, Vivaldi… (Chromium 121 o superior)**

1. Abre `chrome://extensions` (o `edge://extensions`, `brave://extensions`, etc.).
2. Activa el **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta `extension/` del proyecto.

**Firefox (140 o superior)**: preparada, pero aún no probada en ejecución.

1. Abre `about:debugging#/runtime/this-firefox`.
2. Pulsa **Cargar complemento temporal** y elige `extension/manifest.json`.

Firefox la quita al cerrarse; para instalarla de forma permanente hay que firmarla en addons.mozilla.org.

### Actualizar

Descarga la versión nueva sobre la misma carpeta (o haz `git pull`) y pulsa ↻ en la tarjeta de la extensión.

## Uso

Haz clic derecho en una imagen y elige **Download no WEBP**. Se guarda en tu carpeta de descargas.

Pulsa el icono de la extensión para cambiar las opciones:

- **Formato**: PNG o JPG.
- **Calidad** y **color de fondo** (solo JPG, que no admite transparencia).
- **Conservar el original si no es WEBP ni AVIF**: guarda intactos los JPG, PNG, GIF y SVG.

Si una descarga falla, el icono muestra un `!` y el motivo aparece al pasar el ratón por encima o al abrir el popup.

## Privacidad y permisos

La conversión se hace en tu equipo. La extensión no tiene servidores, analítica ni código de terceros. Solo se conecta a la dirección de la imagen que descargas, con tus cookies de esa web para que funcionen las imágenes que requieren sesión.

| Permiso | Para qué se usa |
| --- | --- |
| Acceso a todos los sitios | Leer la imagen elegida, esté en el dominio que esté |
| `contextMenus` | Añadir la opción al clic derecho |
| `downloads` | Guardar la imagen y saber cuándo ha terminado |
| `scripting` | Leer la imagen desde la propia página si la web rechaza la descarga directa |
| `storage` | Guardar tus opciones (el navegador las sincroniza si tienes activada su sincronización) |
| `offscreen` | Convertir la imagen en una página oculta (solo Chromium) |

## Limitaciones

- De las imágenes animadas se guarda un solo fotograma, salvo los GIF con «Conservar el original» activado.
- La opción no aparece en fondos CSS ni en imágenes tapadas por otro elemento: el navegador no las trata como imágenes.
- Puede fallar en webs que bloquean la descarga de sus imágenes (anti-hotlink) y las sirven desde otro dominio sin CORS.
- No funciona en páginas protegidas del navegador ni en las tiendas de extensiones.

## Desarrollo

Sin dependencias ni compilación: se edita `extension/` y se recarga la extensión. Pruebas (requieren Node.js): `npm test`.

Los iconos PNG de `extension/icons/` salen de `assets/icon.svg`.
