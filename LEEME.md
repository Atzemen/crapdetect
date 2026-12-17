# Detector de objetos (MediaPipe Web)

Archivos:
- `detector.js`  -> módulo reutilizable (clase ObjectDetectionModule). Sin dependencias de interfaz.
- `index.html`   -> página de muestra (cámara, cajas, FPS, umbral, cambio de cámara y de modelo).
- `labels.js`    -> traducción de las 80 clases al español (el selector de idioma de la página la usa).

## Probar en el celular
La cámara SOLO funciona en HTTPS (o localhost). Opciones rápidas:
1. Subir la carpeta a GitHub Pages, Netlify o Cloudflare Pages (gratis, HTTPS automático).
2. En el PC: `npx serve` y abrir con un túnel HTTPS (ej. `npx localtunnel --port 3000`).
No sirve abrir index.html con doble clic (los módulos ES no cargan desde file://).

## Usar el módulo en otra app
```js
import { ObjectDetectionModule } from "./detector.js";
const det = new ObjectDetectionModule({ scoreThreshold: 0.6, allowlist: ["person", "cell phone"] });
await det.init();
det.onDetections(({ detections }) => { /* [{label, score, box:{x,y,w,h}}] en píxeles del video */ });
await det.start(document.querySelector("video"));
```

## Notas
- Modelo por defecto: EfficientDet-Lite0 (80 clases COCO). Para clases propias se entrena un modelo con MediaPipe Model Maker y se pasa su .tflite en `modelUrl`.
- Para uso sin conexión, descargar vision_bundle.mjs, la carpeta wasm/ y el .tflite, y apuntar las constantes de detector.js a rutas locales.
