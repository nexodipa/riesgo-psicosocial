/**
 * Cuestionario de evaluación de riesgo psicosocial del Ministerio del Trabajo del Ecuador.
 *
 * Fuente: "Guía para la aplicación del cuestionario de evaluación de riesgo psicosocial",
 * Ministerio del Trabajo, Dirección de Seguridad, Salud en el Trabajo y Gestión Integral de Riesgos.
 * Instrumento oficial de descarga y aplicación gratuita. Los textos de los ítems se
 * reproducen tal como aparecen en el formulario oficial (incluida su redacción original).
 *
 * Escala: 4 = Completamente de acuerdo, 3 = Parcialmente de acuerdo, 2 = Poco de acuerdo,
 * 1 = En desacuerdo. A menor puntaje, mayor riesgo.
 */

export type RiskLevel = 'bajo' | 'medio' | 'alto';

export type Likert = 1 | 2 | 3 | 4;

export const LIKERT_OPTIONS: ReadonlyArray<{ value: Likert; label: string }> = [
  { value: 4, label: 'Completamente de acuerdo' },
  { value: 3, label: 'Parcialmente de acuerdo' },
  { value: 2, label: 'Poco de acuerdo' },
  { value: 1, label: 'En desacuerdo' },
];

export const ITEM_COUNT = 58;

/** Identificadores de las 7 dimensiones principales más "otros" (8.ª dimensión del instrumento). */
export type DimensionId =
  | 'carga_ritmo'
  | 'desarrollo_competencias'
  | 'liderazgo'
  | 'margen_accion'
  | 'organizacion'
  | 'recuperacion'
  | 'soporte_apoyo'
  | 'otros';

export type SubdimensionId =
  | 'acoso_discriminatorio'
  | 'acoso_laboral'
  | 'acoso_sexual'
  | 'adiccion_trabajo'
  | 'condiciones_trabajo'
  | 'doble_presencia'
  | 'estabilidad'
  | 'salud_autopercibida';

export interface Band {
  /** Intervalo inclusivo [min, max] de la suma de puntos. */
  bajo: [number, number];
  medio: [number, number];
  alto: [number, number];
}

export interface DimensionDef {
  id: DimensionId;
  name: string;
  items: number[];
  band: Band;
}

export interface SubdimensionDef {
  id: SubdimensionId;
  name: string;
  items: number[];
  band: Band;
}

/** Tabla 2 (ítems) y Tabla 3 (niveles) de la guía oficial. */
export const DIMENSIONS: ReadonlyArray<DimensionDef> = [
  { id: 'carga_ritmo', name: 'Carga y ritmo de trabajo', items: [1, 2, 3, 4], band: { bajo: [13, 16], medio: [8, 12], alto: [4, 7] } },
  { id: 'desarrollo_competencias', name: 'Desarrollo de competencias', items: [5, 6, 7, 8], band: { bajo: [13, 16], medio: [8, 12], alto: [4, 7] } },
  { id: 'liderazgo', name: 'Liderazgo', items: [9, 10, 11, 12, 13, 14], band: { bajo: [18, 24], medio: [12, 17], alto: [6, 11] } },
  { id: 'margen_accion', name: 'Margen de acción y control', items: [15, 16, 17, 18], band: { bajo: [13, 16], medio: [8, 12], alto: [4, 7] } },
  { id: 'organizacion', name: 'Organización del trabajo', items: [19, 20, 21, 22, 23, 24], band: { bajo: [18, 24], medio: [12, 17], alto: [6, 11] } },
  { id: 'recuperacion', name: 'Recuperación', items: [25, 26, 27, 28, 29], band: { bajo: [16, 20], medio: [10, 15], alto: [5, 9] } },
  { id: 'soporte_apoyo', name: 'Soporte y apoyo', items: [30, 31, 32, 33, 34], band: { bajo: [16, 20], medio: [10, 15], alto: [5, 9] } },
  {
    id: 'otros',
    name: 'Otros puntos importantes',
    items: Array.from({ length: 24 }, (_, i) => 35 + i),
    band: { bajo: [73, 96], medio: [49, 72], alto: [24, 48] },
  },
];

export const SUBDIMENSIONS: ReadonlyArray<SubdimensionDef> = [
  { id: 'acoso_discriminatorio', name: 'Acoso discriminatorio', items: [35, 38, 53, 56], band: { bajo: [13, 16], medio: [8, 12], alto: [4, 7] } },
  { id: 'acoso_laboral', name: 'Acoso laboral', items: [41, 50], band: { bajo: [7, 8], medio: [5, 6], alto: [2, 4] } },
  { id: 'acoso_sexual', name: 'Acoso sexual', items: [43, 48], band: { bajo: [7, 8], medio: [5, 6], alto: [2, 4] } },
  { id: 'adiccion_trabajo', name: 'Adicción al trabajo', items: [36, 45, 51, 55, 57], band: { bajo: [16, 20], medio: [10, 15], alto: [5, 9] } },
  { id: 'condiciones_trabajo', name: 'Condiciones del trabajo', items: [40, 47], band: { bajo: [7, 8], medio: [5, 6], alto: [2, 4] } },
  { id: 'doble_presencia', name: 'Doble presencia (laboral - familiar)', items: [46, 49], band: { bajo: [7, 8], medio: [5, 6], alto: [2, 4] } },
  { id: 'estabilidad', name: 'Estabilidad laboral y emocional', items: [37, 39, 42, 52, 54], band: { bajo: [16, 20], medio: [10, 15], alto: [5, 9] } },
  { id: 'salud_autopercibida', name: 'Salud auto percibida', items: [44, 58], band: { bajo: [7, 8], medio: [5, 6], alto: [2, 4] } },
];

/** Tabla 4: nivel de riesgo general (suma de los 58 ítems, rango 58 a 232). */
export const GLOBAL_BAND: Band = { bajo: [175, 232], medio: [117, 174], alto: [58, 116] };

export const LEVEL_DESCRIPTION: Record<RiskLevel, string> = {
  alto:
    'El riesgo es de impacto potencial alto sobre la seguridad y la salud de las personas, los niveles de peligro son intolerables y pueden generar efectos nocivos para la salud e integridad física de las personas de manera inmediata. Se deben aplicar las medidas de seguridad y prevención de manera continua y conforme a la necesidad específica identificada para evitar el incremento a la probabilidad y frecuencia.',
  medio:
    'El riesgo es de impacto potencial moderado sobre la seguridad y salud puede comprometer las mismas en el mediano plazo, causando efectos nocivos para la salud, afectaciones a la integridad física y enfermedades ocupacionales. En caso de que no se aplicaren las medidas de seguridad y prevención correspondientes de manera continua y conforme a la necesidad específica identificada, los impactos pueden generarse con mayor probabilidad y frecuencia.',
  bajo:
    'El riesgo es de impacto potencial mínimo sobre la seguridad y salud, no genera a corto plazo efectos nocivos. Estos efectos pueden ser evitados a través de un monitoreo periódico de la frecuencia y probabilidad de que ocurra y se presente una enfermedad ocupacional, las acciones irán enfocadas a garantizar que el nivel se mantenga.',
};

/** Los 58 ítems, en el orden y con la redacción del formulario oficial. */
export const ITEMS: ReadonlyArray<string> = [
  'Considero que son aceptables las solicitudes y requerimientos que me piden otras personas (compañeros de trabajo, usuarios, clientes)',
  'Decido el ritmo de trabajo en mis actividades',
  'Las actividades y/o responsabilidades que me fueron asignadas no me causan estrés',
  'Tengo suficiente tiempo para realizar todas las actividades que me han sido encomendadas dentro de mi jornada laboral',
  'Considero que tengo los suficientes conocimientos, habilidades y destrezas para desarrollar el trabajo para el cual fuí contratado',
  'En mi trabajo aprendo y adquiero nuevos conocimientos, habilidades y destrezas de mis compañeros de trabajo',
  'En mi trabajo se cuenta con un plan de carrera, capacitación y/o entrenamiento para el desarrollo de mis conocimientos, habilidades y destrezas',
  'En mi trabajo se evalúa objetiva y periódicamente las actividades que realizo',
  'En mi trabajo se reconoce y se da crédito a la persona que realiza un buen trabajo o logran sus objetivos.',
  'Mi jefe inmediato está dispuesto a escuchar propuestas de cambio e iniciativas de trabajo',
  'Mi jefe inmediato establece metas, plazos claros y factibles para el cumplimiento de mis funciones o actividades',
  'Mi jefe inmediato interviene, brinda apoyo, soporte y se preocupa cuando tengo demasiado trabajo que realizar',
  'Mi jefe inmediato me brinda suficientes lineamientos y retroalimentación para el desempeño de mi trabajo',
  'Mi jefe inmediato pone en consideración del equipo de trabajo, las decisiones que pueden afectar a todos.',
  'En mi trabajo existen espacios de discusión para debatir abiertamente los problemas comunes y diferencias de opinión',
  'Me es permitido realizar el trabajo con colaboración de mis compañeros de trabajo y/u otras áreas',
  'Mi opinión es tomada en cuenta con respecto a fechas límites en el cumplimiento de mis actividades o cuando exista cambio en mis funciones',
  'Se me permite aportar con ideas para mejorar las actividades y la organización del trabajo',
  'Considero que las formas de comunicación en mi trabajo son adecuados, accesibles y de fácil comprensión',
  'En mi trabajo se informa regularmente de la gestión y logros de la empresa o institución a todos los trabajadores y servidores',
  'En mi trabajo se respeta y se toma en consideración las limitaciones de las personas con discapacidad para la asignación de roles y tareas',
  'En mi trabajo tenemos reuniones suficientes y significantes para el cumplimiento de los objetivos',
  'Las metas y objetivos en mi trabajo son claros y alcanzables',
  'Siempre dispongo de tareas y actividades a realizar en mi jornada y lugar de trabajo',
  'Después del trabajo tengo la suficiente energía como para realizar otras actividades',
  'En mi trabajo se me permite realizar pausas de periodo corto para renovar y recuperar la energía.',
  'En mi trabajo tengo tiempo para dedicarme a reflexionar sobre mi desempeño en el trabajo',
  'Tengo un horario y jornada de trabajo que se ajusta a mis expectativas y exigencias laborales',
  'Todos los días siento que he descansado lo suficiente y que tengo la energía para iniciar mi trabajo',
  'El trabajo está organizado de tal manera que fomenta la colaboración de equipo y el diálogo con otras personas',
  'En mi trabajo percibo un sentimiento de compañerismo y bienestar con mis colegas',
  'En mi trabajo se brinda el apoyo necesario a los trabajadores sustitutos o trabajadores con algún grado de discapacidad y enfermedad',
  'En mi trabajo se me brinda ayuda técnica y administrativa cuando lo requiero',
  'En mi trabajo tengo acceso a la atención de un médico, psicólogo, trabajadora social, consejero, etc. en situaciones de crisis y/o rehabilitación',
  'En mi trabajo tratan por igual a todos, indistintamente la edad que tengan',
  'Las directrices y metas que me autoimpongo, las cumplo dentro de mi jornada y horario de trabajo',
  'En mi trabajo existe un buen ambiente laboral',
  'Tengo un trabajo donde los hombres y mujeres tienen las mismas oportunidades',
  'En mi trabajo me siento aceptado y valorado',
  'Los espacios y ambientes físicos en mi trabajo brindan las facilidades para el acceso de las personas con discapacidad',
  'Considero que mi trabajo está libre de amenazas, humillaciones, ridiculizaciones, burlas, calumnias o difamaciones reiteradas con el fin de causarme daño',
  'Me siento estable a pesar de cambios que se presentan en mi trabajo',
  'En mi trabajo estoy libre de conductas sexuales que afecten mi integridad física, psicológica y moral',
  'Considero que el trabajo que realizo no me causa efectos negativos a mi salud física y mental',
  'Me resulta fácil relajarme cuando no estoy trabajando',
  'Siento que mis problemas familiares o personales no influyen en el desempeño de las actividades en el trabajo',
  'Las instalaciones, ambientes, equipos, maquinaria y herramientas que utilizo para realizar el trabajo son las adecuadas para no sufrir accidentes de trabajo y enfermedades profesionales',
  'Mi trabajo esta libre de acoso sexual',
  'En mi trabajo se me permite solucionar mis problemas familiares y personales',
  'Tengo un trabajo libre de conflictos estresantes, rumores maliciosos o calumniosos sobre mi persona',
  'Tengo un equilibrio y separo bien el trabajo de mi vida personal',
  'Estoy orgulloso de trabajar en mi empresa o institución',
  'En mi trabajo se respeta mi ideología, opinión política, religiosa, nacionalidad y orientación sexual.',
  'Mi trabajo y los aportes que realizo son valorados y me generan motivación',
  'Me siento libre de culpa cuando no estoy trabajando en algo',
  'En mi trabajo no existen espacios de uso exclusivo de un grupo determinado de personas ligados a un privilegio, por ejemplo, cafetería exclusiva, baños exclusivos, etc., mismo que causa malestar y perjudica mi ambiente laboral',
  'Puedo dejar de pensar en el trabajo durante mi tiempo libre (pasatiempos, actividades de recreación, otros)',
  'Considero que me encuentro física y mentalmente saludable',
];

/** Datos generales del formulario oficial (sin datos personales; el cuestionario es anónimo). */
export const DEMOGRAPHIC_FIELDS = {
  area: ['Administrativa', 'Operativa', 'Técnico / Tecnológico'],
  instruccion: ['Ninguno', 'Educación básica', 'Educación media', 'Bachillerato', 'Tercer nivel', 'Cuarto nivel', 'Otro'],
  antiguedad: ['0-2 años', '3-10 años', '11-20 años', 'Igual o superior a 21 años'],
  edad: ['16-24 años', '25-34 años', '35-43 años', '44-52 años', 'Igual o superior a 53 años'],
  etnia: ['Indígena', 'Afroecuatoriano', 'Mestizo/a', 'Blanco/a', 'Montubio/a', 'Otro'],
  genero: ['Masculino', 'Femenino'],
} as const;

export type DemographicKey = keyof typeof DEMOGRAPHIC_FIELDS;

export const DEMOGRAPHIC_LABELS: Record<DemographicKey, string> = {
  area: 'Área de trabajo',
  instruccion: 'Nivel de instrucción',
  antiguedad: 'Antigüedad en la empresa',
  edad: 'Edad',
  etnia: 'Auto-identificación étnica',
  genero: 'Género',
};
