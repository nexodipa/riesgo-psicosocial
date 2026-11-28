# Riesgo psicosocial

Captura, cálculo e informe del **Cuestionario de evaluación de riesgo psicosocial del Ministerio del Trabajo del Ecuador** (58 ítems, 8 dimensiones). Proyecto de Nexo Digital Partners.

## Qué resuelve

El Ministerio publica gratis el cuestionario, la guía y una herramienta de tabulación en hoja de cálculo, pero el analista debe transcribir a mano cada cuestionario en papel. Esta aplicación aporta:

- **Captura rápida por teclado:** se teclean los 58 dígitos (1 a 4) de corrido y Enter guarda el cuestionario.
- **Aplicación en pantalla:** la persona responde sola y ve su resultado al terminar.
- **Resultados consolidados:** personas por nivel de riesgo en cada dimensión y área de «Otros puntos importantes», prioridades y cortes por grupo.
- **Informe imprimible** (A4, guardable en PDF) con la interpretación oficial de cada nivel.
- **Anonimato:** sin nombre ni datos personales; los subgrupos de menos de 5 personas se ocultan.
- **Privacidad:** todo ocurre en el navegador; los datos no salen del equipo. Respaldo con exportación e importación CSV.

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

## Desarrollo

```bash
npm install
npm test
npm run dev
npm run build
```
