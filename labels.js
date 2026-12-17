// labels.js — Traducción de las 80 clases COCO (inglés -> español).
// Si el modelo devuelve una etiqueta que no está aquí, se muestra en inglés.

export const ES = {
  "person": "persona", "bicycle": "bicicleta", "car": "auto", "motorcycle": "moto",
  "airplane": "avión", "bus": "bus", "train": "tren", "truck": "camión", "boat": "bote",
  "traffic light": "semáforo", "fire hydrant": "grifo", "stop sign": "señal de pare",
  "parking meter": "parquímetro", "bench": "banca",
  "bird": "pájaro", "cat": "gato", "dog": "perro", "horse": "caballo", "sheep": "oveja",
  "cow": "vaca", "elephant": "elefante", "bear": "oso", "zebra": "cebra", "giraffe": "jirafa",
  "backpack": "mochila", "umbrella": "paraguas", "handbag": "cartera", "tie": "corbata",
  "suitcase": "maleta",
  "frisbee": "frisbee", "skis": "esquís", "snowboard": "snowboard", "sports ball": "pelota",
  "kite": "volantín", "baseball bat": "bate de béisbol", "baseball glove": "guante de béisbol",
  "skateboard": "skate", "surfboard": "tabla de surf", "tennis racket": "raqueta de tenis",
  "bottle": "botella", "wine glass": "copa", "cup": "taza", "fork": "tenedor",
  "knife": "cuchillo", "spoon": "cuchara", "bowl": "bol",
  "banana": "plátano", "apple": "manzana", "sandwich": "sándwich", "orange": "naranja",
  "broccoli": "brócoli", "carrot": "zanahoria", "hot dog": "completo", "pizza": "pizza",
  "donut": "dona", "cake": "torta",
  "chair": "silla", "couch": "sofá", "potted plant": "planta en maceta", "bed": "cama",
  "dining table": "mesa de comedor", "toilet": "inodoro",
  "tv": "televisor", "laptop": "notebook", "mouse": "mouse", "remote": "control remoto",
  "keyboard": "teclado", "cell phone": "celular", "microwave": "microondas", "oven": "horno",
  "toaster": "tostadora", "sink": "lavaplatos", "refrigerator": "refrigerador",
  "book": "libro", "clock": "reloj", "vase": "florero", "scissors": "tijeras",
  "teddy bear": "peluche", "hair drier": "secador de pelo", "toothbrush": "cepillo de dientes",
};

/** @param {string} label etiqueta en inglés  @param {"es"|"en"|"both"} lang */
export function translate(label, lang) {
  const es = ES[label.toLowerCase()] ?? label;
  if (lang === "es") return es;
  if (lang === "both") return es === label ? label : `${es} / ${label}`;
  return label;
}
