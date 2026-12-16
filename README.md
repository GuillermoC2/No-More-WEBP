# <img src="extension/icons/icon-48.png" width="32" alt=""> NoMoreWEBP

[English](#english) · [Español](#español)

## English

Browser extension that adds **Download no WEBP** to the right-click menu of images. It saves them as PNG (default) or JPG, never as WEBP.

| PNG, light theme | JPG, dark theme |
| :---: | :---: |
| <img src="docs/en/popup-png.png" width="340" alt="Options popup with PNG selected"> | <img src="docs/en/popup-jpg.png" width="340" alt="Options popup with JPG selected, quality and background color"> |

### Installation

#### 1. Download the project

Click **Code → Download ZIP** on this page and unzip it into a folder you won't delete: the browser loads the extension from there.

Or with Git:

```sh
git clone https://github.com/GuillermoC2/No-More-WEBP.git
```

#### 2. Load it in your browser

**Chrome, Edge, Brave, Opera, Vivaldi… (Chromium 121 or later)**

1. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`, etc.).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose the project's `extension/` folder.

**Firefox (140 or later)**: ready for it, but not yet tested in a running browser.

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and choose `extension/manifest.json`.

Firefox removes it when it closes; installing it permanently requires signing it at addons.mozilla.org.

#### Updating

Download the new version over the same folder (or run `git pull`) and click ↻ on the extension's card.

### Usage

Right-click an image and choose **Download no WEBP**. It is saved to your downloads folder.

Click the extension's icon to change the options, shown in English or Spanish depending on your browser's language:

- **Format**: PNG or JPG.
- **Quality** and **background color** (JPG only, since it has no transparency).
- **Keep the original if it isn't WEBP or AVIF**: saves JPG, PNG, GIF and SVG images untouched.

If a download fails, the icon shows a `!`; hover over it or open the popup to see why.

### Privacy and permissions

Images are converted on your computer. The extension has no servers, analytics or third-party code. It only connects to the address of the image you download, using your cookies for that site so that images behind a login work.

| Permission | What it is used for |
| --- | --- |
| Access to all sites | Reading the chosen image, whatever domain it is on |
| `contextMenus` | Adding the right-click option |
| `downloads` | Saving the image and knowing when it has finished |
| `scripting` | Reading the image from the page itself if the site rejects the direct download |
| `storage` | Saving your options (synced by the browser if you have its sync turned on) |
| `offscreen` | Converting the image in a hidden page (Chromium only) |

### Limitations

- Animated images are saved as a single frame, except GIFs with “Keep the original” turned on.
- The option doesn't appear on CSS backgrounds or on images covered by another element: the browser doesn't treat them as images.
- It may fail on sites that block downloads of their images (anti-hotlinking) and serve them from another domain without CORS.
- It doesn't work on protected browser pages or in extension stores.

### Development

No dependencies and no build step: edit `extension/` and reload the extension. Tests (require Node.js): `npm test`.

The PNG icons in `extension/icons/` are made from `assets/icon.svg`.

---

## Español

Extensión de navegador que añade **Download no WEBP** al menú de clic derecho de las imágenes. Las descarga en PNG (por defecto) o JPG, nunca en WEBP.

| PNG, tema claro | JPG, tema oscuro |
| :---: | :---: |
| <img src="docs/es/popup-png.png" width="340" alt="Popup de opciones con PNG seleccionado"> | <img src="docs/es/popup-jpg.png" width="340" alt="Popup de opciones con JPG seleccionado, calidad y color de fondo"> |

### Instalación

#### 1. Descarga el proyecto

Pulsa **Code → Download ZIP** en esta página y descomprime el archivo en una carpeta que no vayas a borrar: el navegador carga la extensión desde ahí.

O con Git:

```sh
git clone https://github.com/GuillermoC2/No-More-WEBP.git
```

#### 2. Cárgala en el navegador

**Chrome, Edge, Brave, Opera, Vivaldi… (Chromium 121 o superior)**

1. Abre `chrome://extensions` (o `edge://extensions`, `brave://extensions`, etc.).
2. Activa el **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta `extension/` del proyecto.

**Firefox (140 o superior)**: preparada, pero aún no probada en ejecución.

1. Abre `about:debugging#/runtime/this-firefox`.
2. Pulsa **Cargar complemento temporal** y elige `extension/manifest.json`.

Firefox la quita al cerrarse; para instalarla de forma permanente hay que firmarla en addons.mozilla.org.

#### Actualizar

Descarga la versión nueva sobre la misma carpeta (o haz `git pull`) y pulsa ↻ en la tarjeta de la extensión.

### Uso

Haz clic derecho en una imagen y elige **Download no WEBP**. Se guarda en tu carpeta de descargas.

Pulsa el icono de la extensión para cambiar las opciones, que aparecen en español o inglés según el idioma del navegador:

- **Formato**: PNG o JPG.
- **Calidad** y **color de fondo** (solo JPG, que no admite transparencia).
- **Conservar el original si no es WEBP ni AVIF**: guarda intactos los JPG, PNG, GIF y SVG.

Si una descarga falla, el icono muestra un `!` y el motivo aparece al pasar el ratón por encima o al abrir el popup.

### Privacidad y permisos

La conversión se hace en tu equipo. La extensión no tiene servidores, analítica ni código de terceros. Solo se conecta a la dirección de la imagen que descargas, con tus cookies de esa web para que funcionen las imágenes que requieren sesión.

| Permiso | Para qué se usa |
| --- | --- |
| Acceso a todos los sitios | Leer la imagen elegida, esté en el dominio que esté |
| `contextMenus` | Añadir la opción al clic derecho |
| `downloads` | Guardar la imagen y saber cuándo ha terminado |
| `scripting` | Leer la imagen desde la propia página si la web rechaza la descarga directa |
| `storage` | Guardar tus opciones (el navegador las sincroniza si tienes activada su sincronización) |
| `offscreen` | Convertir la imagen en una página oculta (solo Chromium) |

### Limitaciones

- De las imágenes animadas se guarda un solo fotograma, salvo los GIF con «Conservar el original» activado.
- La opción no aparece en fondos CSS ni en imágenes tapadas por otro elemento: el navegador no las trata como imágenes.
- Puede fallar en webs que bloquean la descarga de sus imágenes (anti-hotlink) y las sirven desde otro dominio sin CORS.
- No funciona en páginas protegidas del navegador ni en las tiendas de extensiones.

### Desarrollo

Sin dependencias ni compilación: se edita `extension/` y se recarga la extensión. Pruebas (requieren Node.js): `npm test`.

Los iconos PNG de `extension/icons/` salen de `assets/icon.svg`.
