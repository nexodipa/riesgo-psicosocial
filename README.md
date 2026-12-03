# Riesgo psicosocial

Prototipo independiente de Nexo Digital Partners para convertir respuestas ficticias de un cuestionario laboral en un resumen de grupo imprimible. La captura y el cálculo toman como referencia el **Cuestionario de evaluación de riesgo psicosocial del Ministerio del Trabajo del Ecuador** (58 ítems, 8 dimensiones).

> **Solo demostración con datos ficticios.** No es una herramienta oficial ni una evaluación laboral. El almacenamiento del navegador no está cifrado; no introduzcas información de trabajadores reales.

[Arranque local](#desarrollo) · [English overview](#english-overview)

## Qué resuelve

El Ministerio publica gratis el cuestionario, la guía y una herramienta de tabulación en hoja de cálculo, pero el analista debe transcribir a mano cada cuestionario en papel. Esta aplicación aporta:

- **Captura rápida por teclado:** se teclean los 58 dígitos (1 a 4) de corrido y Enter guarda el cuestionario.
- **Aplicación en pantalla:** la persona responde sola y ve su resultado al terminar.
- **Resultados consolidados:** personas por nivel de riesgo en cada dimensión y área de «Otros puntos importantes», prioridades y cortes por grupo.
- **Informe imprimible** (A4, guardable en PDF) con la interpretación oficial de cada nivel.
- **Segmentación:** las tablas ocultan subgrupos de menos de 5 registros. Esto no garantiza anonimato: el texto libre y los datos demográficos pueden identificar a alguien.
- **Almacenamiento:** el navegador conserva los datos sin cifrado. Usa CSV para la hoja de cálculo y el archivo `.psico-backup` solo para restaurar en la aplicación. No abras el respaldo en una hoja de cálculo.

## Fidelidad al instrumento

- Los 58 ítems se verifican contra el PDF oficial: `npx tsx scripts/verify-items.mts guia.txt`, donde `guia.txt` sale de `pdftotext -layout` sobre la guía.
- Intervalos por dimensión (Tabla 3) y global (Tabla 4) tal como figuran en la guía; las pruebas comprueban que no haya huecos ni solapes y los valores límite.
- Un cuestionario incompleto se rechaza: el formulario oficial obliga a contestar todos los ítems.

## Decisiones propias (no vienen de la guía)

La guía no define cómo consolidar a varias personas ni un tamaño mínimo de muestra. Esta herramienta muestra la distribución por nivel y el promedio como apoyo, y fija en 5 el mínimo para publicar un subgrupo. Revisar con el profesional responsable antes de uso formal.

## Pendiente

- Recolección remota con enlace anónimo (requiere servidor, consentimiento informado y revisión de la Ley Orgánica de Protección de Datos Personales: etnia, género y salud son datos sensibles).
- Comparación entre aplicaciones de distintos años.
- Plan de acción y documentación para el registro en el SUT.

## English overview

This is an independent TypeScript/React prototype for turning responses to Ecuador's workplace psychosocial risk questionnaire into group-level reports. It demonstrates keyboard data entry, browser-based forms, and printable summaries. Use synthetic records only. It is not an official tool or a substitute for a workplace assessment, and browser storage is not encrypted. To run it locally, see [Development](#desarrollo).

## Desarrollo

```bash
npm install
npm run dev
```

Abre la dirección que imprime Vite. Para ver el flujo, captura una respuesta inventada por teclado o ítem a ítem, revisa la distribución por dimensión y abre el informe imprimible. Usa nombres, grupos y respuestas ficticios también en las exportaciones.

`npm test` comprueba la lógica del prototipo; `npm run build` genera la compilación. Ninguno equivale a una evaluación de los riesgos de un lugar de trabajo.
