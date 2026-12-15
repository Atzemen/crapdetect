// detector.js — Módulo reutilizable de detección de objetos (MediaPipe Tasks Vision, Web)
// No toca el DOM más que el <video> que se le entrega. Emite detecciones como datos,
// para poder usarlo luego en un juego con RA, una app sensora, etc.

const VERSION = "1.4.0";
const BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/vision_bundle.mjs`;
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`;

export const MODELS = {
  rapido: "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite",
  preciso: "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite2/float16/1/efficientdet_lite2.tflite",
};

export class ObjectDetectionModule {
  /**
   * @param {object} opts
   * @param {string} [opts.modelUrl]       URL o ruta local del .tflite
   * @param {number} [opts.scoreThreshold] 0..1
   * @param {number} [opts.maxResults]
   * @param {string[]} [opts.allowlist]    Solo estas categorías (ej. ["person","cell phone"])
   * @param {string[]} [opts.denylist]
   */
  constructor(opts = {}) {
    this.opts = {
      modelUrl: MODELS.rapido,
      scoreThreshold: 0.5,
      maxResults: 8,
      ...opts,
    };
    this.detector = null;
    this.video = null;
    this.stream = null;
    this.facingMode = "environment";
    this.running = false;
    this.listeners = new Set();
    this._raf = 0;
    this._lastVideoTime = -1;
    this.delegate = null;
  }

  /** Suscribirse a detecciones. Devuelve función para cancelar. */
  onDetections(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  async _createDetector() {
    const { ObjectDetector, FilesetResolver } = await import(BUNDLE);
    const fileset = await FilesetResolver.forVisionTasks(WASM);
    const base = (delegate) => ({
      baseOptions: { modelAssetPath: this.opts.modelUrl, delegate },
      runningMode: "VIDEO",
      scoreThreshold: this.opts.scoreThreshold,
      maxResults: this.opts.maxResults,
      categoryAllowlist: this.opts.allowlist,
      categoryDenylist: this.opts.denylist,
    });
    try {
      this.detector = await ObjectDetector.createFromOptions(fileset, base("GPU"));
      this.delegate = "GPU";
    } catch (e) {
      console.warn("GPU no disponible, usando CPU", e);
      this.detector = await ObjectDetector.createFromOptions(fileset, base("CPU"));
      this.delegate = "CPU";
    }
  }

  /** Carga el modelo. Llamar una vez (o de nuevo tras cambiar de modelo). */
  async init() {
    if (this.detector) { this.detector.close(); this.detector = null; }
    await this._createDetector();
    return this.delegate;
  }

  /** Cambia umbral / máximo de resultados / listas sin recargar el modelo. */
  async setOptions({ scoreThreshold, maxResults, allowlist, denylist } = {}) {
    if (scoreThreshold !== undefined) this.opts.scoreThreshold = scoreThreshold;
    if (maxResults !== undefined) this.opts.maxResults = maxResults;
    if (allowlist !== undefined) this.opts.allowlist = allowlist;
    if (denylist !== undefined) this.opts.denylist = denylist;
    await this.detector?.setOptions({
      scoreThreshold: this.opts.scoreThreshold,
      maxResults: this.opts.maxResults,
      categoryAllowlist: this.opts.allowlist,
      categoryDenylist: this.opts.denylist,
    });
  }

  async setModel(modelUrl) {
    this.opts.modelUrl = modelUrl;
    const was = this.running;
    this.running = false;
    cancelAnimationFrame(this._raf);
    await this.init();
    this.running = was;
    if (was) this._loop();
  }

  /** Abre la cámara y empieza a detectar sobre el <video> dado. */
  async start(videoEl, facingMode = this.facingMode) {
    if (!this.detector) await this.init();
    this.stop();
    this.video = videoEl;
    this.facingMode = facingMode;
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });
    videoEl.srcObject = this.stream;
    videoEl.muted = true;
    videoEl.setAttribute("playsinline", ""); // imprescindible en iOS
    await videoEl.play();
    this.running = true;
    this._lastVideoTime = -1;
    this._loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this._raf);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  async switchCamera() {
    const next = this.facingMode === "environment" ? "user" : "environment";
    await this.start(this.video, next);
  }

  /** Detecta sobre una imagen/canvas/video puntual (modo imagen no requerido: usa el flujo de video). */
  _loop = () => {
    if (!this.running) return;
    const v = this.video;
    if (v.readyState >= 2 && v.currentTime !== this._lastVideoTime) {
      this._lastVideoTime = v.currentTime;
      const t0 = performance.now();
      const result = this.detector.detectForVideo(v, t0);
      const ms = performance.now() - t0;
      const detections = result.detections.map((d) => ({
        label: d.categories[0].categoryName,
        score: d.categories[0].score,
        // Caja en píxeles del video: origen arriba-izquierda
        box: {
          x: d.boundingBox.originX,
          y: d.boundingBox.originY,
          w: d.boundingBox.width,
          h: d.boundingBox.height,
        },
      }));
      const frame = { detections, inferenceMs: ms, width: v.videoWidth, height: v.videoHeight };
      this.listeners.forEach((cb) => cb(frame));
    }
    this._raf = requestAnimationFrame(this._loop);
  };
}
