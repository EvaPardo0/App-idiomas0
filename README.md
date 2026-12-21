# Idiomas

App personal para llegar a **C2 en inglés (americano)** y **C1–C2 en francés (de Francia)**. Se instala en el móvil desde el navegador y funciona como una app.

> Tus notas, tarjetas y claves se guardan solo en tu dispositivo, nunca en este repositorio. Exporta una copia de vez en cuando desde Ajustes.

## Qué hace

**Todo se puntúa de 0 a 100.** Cada ejercicio da una nota real, y esas notas forman un árbol:

- **Nota global del idioma** → nivel estimado (B1 · B2 · C1 · C2)
  - **Vocabulario** → por tema (Negocios, Reuniones y negociación, Finanzas, Tecnología, Expresiones, Registro culto)
  - **Gramática** → por punto gramatical
  - **Pronunciación** → vocales, consonantes, entonación y ritmo → **nota de cada fonema**
  - **Fluidez** → ritmo, pausas, muletillas, pronunciación en habla, gramática, vocabulario y coherencia
  - **Comprensión auditiva** → comprensión de audios y dictado

**Cómo se calcula el nivel:** cada ejercicio está etiquetado B1–C2. Tienes un nivel cuando mantienes una nota ≥ 80 en ejercicios de ese nivel, con un mínimo de 3 intentos. Aprobar ejercicios de B2 no te da un C2. Las notas pesan más lo reciente, así que reflejan tu nivel actual.

**Diagnóstico inicial** (~25 min por idioma): pregunta si conoces cada palabra y lo comprueba con opciones. Incluye gramática por niveles, audios con preguntas, dictado, lectura en voz alta y 60–90 s de habla libre. Al terminar ves tu nota, tu nivel y lo que peor te ha salido.

**Sesión diaria** (20 min, ajustable): tarjetas que toca repasar y vocabulario nuevo de tus temas más flojos, gramática de tus puntos débiles, frases con los fonemas que peor pronuncias, comprensión o dictado (alternando cada día) y habla libre. Al final ves la nota de la sesión y cuánto ha subido o bajado cada rama.

**Pronunciación tipo ELSA:** se evalúa el audio, no un texto transcrito. Usa Azure Pronunciation Assessment para dar nota a la frase, a cada palabra y a cada fonema. En inglés te dice también cómo ha sonado el fonema («ha sonado como /s/») y cómo colocar lengua y labios. Puedes reescuchar tu grabación y compararla con la voz nativa normal y lenta.

## Lo que necesitas (gratis)

| Servicio | Para qué | Plan |
|---|---|---|
| **Azure Speech** | Pronunciación, fluidez y voz nativa | Capa **Free F0**: 5 h de audio al mes y 0,5 M de caracteres de voz |
| **Gemini API** | Corregir tu habla libre y tus respuestas escritas, y generar tarjetas y ejercicios nuevos | Capa gratuita de Google AI Studio |

Las dos claves se pegan en **Ajustes** dentro de la app.

**Azure:** entra en portal.azure.com → Crear un recurso → «Speech» → plan de tarifa **Free F0** → región West Europe → Crear. Copia «Clave 1» y la región desde «Claves y punto de conexión».

**Gemini:** entra en aistudio.google.com → «Get API key» → crear clave.

Sin claves también puedes usar el vocabulario, la gramática, la comprensión y el dictado (con la voz del navegador).

## Desarrollo

```
npm install
npm run dev      # local
npm run build    # compila a /docs (GitHub Pages)
```

GitHub Pages: Settings → Pages → Branch `main`, carpeta `/docs`.

Contenido: `src/content/en.js` y `src/content/fr.js`. Notas: `src/scoring.js`. Sesión y diagnóstico: `src/plan.js`.
