export type OrthographyFamily = "bv" | "h" | "cqz" | "acentuacion";

export type OrthographyRule = {
  wrong: string;
  correct: string;
  message: string;
  family: OrthographyFamily;
};

export type OrthographyChallenge = {
  id: string;
  family: Exclude<OrthographyFamily, "acentuacion">;
  correct: string;
  wrong: string;
  hint: string;
  explanation: string;
};

export const ORTHOGRAPHY_CHALLENGES: OrthographyChallenge[] = [
  { id: "bv-01", family: "bv", correct: "burra", wrong: "vurra", hint: "El sonido puede engañar, pero esta palabra va con B.", explanation: "Burra se escribe con B." },
  { id: "bv-02", family: "bv", correct: "burro", wrong: "vurro", hint: "Los animales de granja no empiezan por V aquí.", explanation: "Burro se escribe con B." },
  { id: "bv-03", family: "bv", correct: "ventana", wrong: "bentana", hint: "La palabra empieza como viento.", explanation: "Ventana se escribe con V." },
  { id: "bv-04", family: "bv", correct: "bicicleta", wrong: "vicicleta", hint: "La primera sílaba suena bi-.", explanation: "Bicicleta se escribe con B." },
  { id: "bv-05", family: "bv", correct: "valiente", wrong: "baliente", hint: "Quien se atreve es valiente.", explanation: "Valiente se escribe con V." },
  { id: "bv-06", family: "bv", correct: "bailar", wrong: "vailar", hint: "El baile empieza por B.", explanation: "Bailar se escribe con B." },
  { id: "bv-07", family: "bv", correct: "vivir", wrong: "bibir", hint: "La vida comparte inicial con esta palabra.", explanation: "Vivir se escribe con V." },
  { id: "bv-08", family: "bv", correct: "escribir", wrong: "escrivir", hint: "Este verbo termina como subir, pero va con B.", explanation: "Escribir se escribe con B." },
  { id: "bv-09", family: "bv", correct: "abuela", wrong: "avuela", hint: "La familia suele empezar por A-B.", explanation: "Abuela se escribe con B." },
  { id: "bv-10", family: "bv", correct: "botella", wrong: "votella", hint: "El recipiente va con B.", explanation: "Botella se escribe con B." },
  { id: "bv-11", family: "bv", correct: "bufanda", wrong: "vufanda", hint: "En invierno usamos una bufanda.", explanation: "Bufanda se escribe con B." },
  { id: "bv-12", family: "bv", correct: "volcán", wrong: "bolcan", hint: "La lava sale de un volcán.", explanation: "Volcán se escribe con V." },
  { id: "bv-13", family: "bv", correct: "verano", wrong: "berano", hint: "La estación del calor va con V.", explanation: "Verano se escribe con V." },
  { id: "bv-14", family: "bv", correct: "barco", wrong: "varco", hint: "Navega con B.", explanation: "Barco se escribe con B." },
  { id: "bv-15", family: "bv", correct: "beso", wrong: "veso", hint: "Los besos empiezan con B.", explanation: "Beso se escribe con B." },
  { id: "bv-16", family: "bv", correct: "viaje", wrong: "biaje", hint: "Viajar empieza por V.", explanation: "Viaje se escribe con V." },

  { id: "h-01", family: "h", correct: "huevo", wrong: "uevo", hint: "Se desayuna con H muda.", explanation: "Huevo se escribe con H." },
  { id: "h-02", family: "h", correct: "helado", wrong: "elado", hint: "El postre frío lleva H.", explanation: "Helado se escribe con H." },
  { id: "h-03", family: "h", correct: "hospital", wrong: "ospital", hint: "Las personas se curan allí.", explanation: "Hospital se escribe con H." },
  { id: "h-04", family: "h", correct: "hormiga", wrong: "ormiga", hint: "Este insecto lleva H al empezar.", explanation: "Hormiga se escribe con H." },
  { id: "h-05", family: "h", correct: "hielo", wrong: "ielo", hint: "Lo frío empieza por H.", explanation: "Hielo se escribe con H." },
  { id: "h-06", family: "h", correct: "héroe", wrong: "eroe", hint: "Los héroes también llevan H.", explanation: "Héroe se escribe con H." },
  { id: "h-07", family: "h", correct: "historia", wrong: "istoria", hint: "Los relatos del pasado empiezan con H.", explanation: "Historia se escribe con H." },
  { id: "h-08", family: "h", correct: "hermano", wrong: "ermano", hint: "La familia también usa H aquí.", explanation: "Hermano se escribe con H." },
  { id: "h-09", family: "h", correct: "hora", wrong: "ora", hint: "El reloj marca la H muda.", explanation: "Hora se escribe con H." },
  { id: "h-10", family: "h", correct: "hotel", wrong: "otel", hint: "Donde se alojan viajeros.", explanation: "Hotel se escribe con H." },
  { id: "h-11", family: "h", correct: "humo", wrong: "umo", hint: "Sube al aire con H.", explanation: "Humo se escribe con H." },
  { id: "h-12", family: "h", correct: "cohete", wrong: "coete", hint: "La nave espacial lleva H en medio.", explanation: "Cohete se escribe con H." },
  { id: "h-13", family: "h", correct: "ahora", wrong: "aora", hint: "El tiempo presente también tiene H.", explanation: "Ahora se escribe con H." },
  { id: "h-14", family: "h", correct: "zanahoria", wrong: "zanaoria", hint: "La verdura naranja tiene H en el centro.", explanation: "Zanahoria se escribe con H." },
  { id: "h-15", family: "h", correct: "almohada", wrong: "almoada", hint: "Dormimos sobre ella con H en medio.", explanation: "Almohada se escribe con H." },
  { id: "h-16", family: "h", correct: "vehículo", wrong: "veiculo", hint: "Los transportes llevan H intermedia.", explanation: "Vehículo se escribe con H." },

  { id: "cqz-01", family: "cqz", correct: "cereza", wrong: "qereza", hint: "El fruto rojo empieza por C.", explanation: "Cereza se escribe con C." },
  { id: "cqz-02", family: "cqz", correct: "cepillo", wrong: "zepillo", hint: "Sirve para peinar o limpiar.", explanation: "Cepillo se escribe con C." },
  { id: "cqz-03", family: "cqz", correct: "cielo", wrong: "sielo", hint: "Lo que vemos arriba va con C.", explanation: "Cielo se escribe con C." },
  { id: "cqz-04", family: "cqz", correct: "queso", wrong: "ceso", hint: "Se come y empieza por QUE-.", explanation: "Queso se escribe con Q." },
  { id: "cqz-05", family: "cqz", correct: "quince", wrong: "cince", hint: "El número 15 lleva QUI-.", explanation: "Quince se escribe con Q." },
  { id: "cqz-06", family: "cqz", correct: "pequeño", wrong: "peceno", hint: "Lo contrario de grande lleva QUE.", explanation: "Pequeño se escribe con Q." },
  { id: "cqz-07", family: "cqz", correct: "zapato", wrong: "sapato", hint: "Lo llevamos en los pies.", explanation: "Zapato se escribe con Z." },
  { id: "cqz-08", family: "cqz", correct: "zorro", wrong: "sorro", hint: "El animal del bosque empieza por Z.", explanation: "Zorro se escribe con Z." },
  { id: "cqz-09", family: "cqz", correct: "azúcar", wrong: "asucar", hint: "Endulza la comida y lleva Z.", explanation: "Azúcar se escribe con Z." },
  { id: "cqz-10", family: "cqz", correct: "cabeza", wrong: "cabesa", hint: "Parte del cuerpo con Z al final.", explanation: "Cabeza se escribe con Z." },
  { id: "cqz-11", family: "cqz", correct: "brazo", wrong: "braso", hint: "Parte del cuerpo con Z en la última sílaba.", explanation: "Brazo se escribe con Z." },
  { id: "cqz-12", family: "cqz", correct: "lazo", wrong: "laso", hint: "Un nudo decorativo lleva Z.", explanation: "Lazo se escribe con Z." },
  { id: "cqz-13", family: "cqz", correct: "cebra", wrong: "zebra", hint: "En español el animal rayado va con C.", explanation: "Cebra se escribe con C." },
  { id: "cqz-14", family: "cqz", correct: "maceta", wrong: "maseta", hint: "Las plantas viven en una maceta.", explanation: "Maceta se escribe con C." },
  { id: "cqz-15", family: "cqz", correct: "zumo", wrong: "sumo", hint: "La bebida de frutas puede llevar Z.", explanation: "Zumo se escribe con Z." },
  { id: "cqz-16", family: "cqz", correct: "cocina", wrong: "qocina", hint: "La habitación para cocinar empieza por C.", explanation: "Cocina se escribe con C." }
];

export const ORTHOGRAPHY_RULES: OrthographyRule[] = [
  ...ORTHOGRAPHY_CHALLENGES.map((challenge) => ({
    wrong: challenge.wrong,
    correct: challenge.correct,
    message: challenge.explanation,
    family: challenge.family,
  })),
  { wrong: "haver", correct: "haber", message: "Haber se escribe con b y sin v.", family: "bv" },
  { wrong: "hiso", correct: "hizo", message: "Hizo se escribe con z.", family: "cqz" },
  { wrong: "cazeria", correct: "caceria", message: "Cacería se escribe con c.", family: "cqz" },
  { wrong: "exámen", correct: "examen", message: "Examen no lleva tilde.", family: "acentuacion" },
  { wrong: "facil", correct: "fácil", message: "Fácil lleva tilde.", family: "acentuacion" },
  { wrong: "accion", correct: "acción", message: "Acción lleva tilde.", family: "acentuacion" },
  { wrong: "corazon", correct: "corazón", message: "Corazón lleva tilde.", family: "acentuacion" },
  { wrong: "poster", correct: "póster", message: "Póster lleva tilde.", family: "acentuacion" },
  { wrong: "sofa", correct: "sofá", message: "Sofá lleva tilde.", family: "acentuacion" },
  { wrong: "television", correct: "televisión", message: "Televisión lleva tilde.", family: "acentuacion" },
  { wrong: "avion", correct: "avión", message: "Avión lleva tilde.", family: "acentuacion" },
  { wrong: "leccion", correct: "lección", message: "Lección lleva tilde.", family: "acentuacion" },
  { wrong: "emocion", correct: "emoción", message: "Emoción lleva tilde.", family: "acentuacion" },
  { wrong: "perdon", correct: "perdón", message: "Perdón lleva tilde.", family: "acentuacion" },
  { wrong: "explicacion", correct: "explicación", message: "Explicación lleva tilde.", family: "acentuacion" },
  { wrong: "informacion", correct: "información", message: "Información lleva tilde.", family: "acentuacion" },
  { wrong: "estacion", correct: "estación", message: "Estación lleva tilde.", family: "acentuacion" },
  { wrong: "atencion", correct: "atención", message: "Atención lleva tilde.", family: "acentuacion" },
  { wrong: "cancion", correct: "canción", message: "Canción lleva tilde.", family: "acentuacion" },
  { wrong: "razon", correct: "razón", message: "Razón lleva tilde.", family: "acentuacion" },
  { wrong: "camion", correct: "camión", message: "Camión lleva tilde.", family: "acentuacion" },
  { wrong: "arbol", correct: "árbol", message: "Árbol lleva tilde.", family: "acentuacion" },
  { wrong: "azucar", correct: "azúcar", message: "Azúcar lleva tilde.", family: "acentuacion" },
  { wrong: "lapiz", correct: "lápiz", message: "Lápiz lleva tilde.", family: "acentuacion" },
  { wrong: "martir", correct: "mártir", message: "Mártir lleva tilde.", family: "acentuacion" },
  { wrong: "murcielago", correct: "murciélago", message: "Murciélago lleva tilde.", family: "acentuacion" },
  { wrong: "numero", correct: "número", message: "Número lleva tilde.", family: "acentuacion" },
  { wrong: "palido", correct: "pálido", message: "Pálido lleva tilde.", family: "acentuacion" },
  { wrong: "regimen", correct: "régimen", message: "Régimen lleva tilde.", family: "acentuacion" },
  { wrong: "ultimo", correct: "último", message: "Último lleva tilde.", family: "acentuacion" }
];

export const ORTHOGRAPHY_LOOKUP = Object.fromEntries(
  ORTHOGRAPHY_RULES.map((rule) => [rule.wrong.toLowerCase(), rule])
);

export const ORTHOGRAPHY_FAMILY_INFO = {
  bv: {
    title: "B y V",
    badge: "NIVEL 1",
    description: "Sonidos parecidos, letras diferentes. Aquí se entrena el oído y la vista."
  },
  h: {
    title: "H y sin H",
    badge: "NIVEL 2",
    description: "La H no suena, pero cambia la ortografía."
  },
  cqz: {
    title: "C, Q y Z",
    badge: "NIVEL 3",
    description: "Detecta qué letra encaja mejor según la palabra."
  }
} as const;
