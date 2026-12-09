# Trazo · Ficha de personaje

Trazo es una figura geométrica sin género que ilustra movimientos cotidianos. Su función es mostrar qué partes cambian de posición y dónde están los apoyos. Aparece en la guía de postura y en el aviso de cambio de posición de oficina y trabajo remoto. [Catálogo de recordatorios y ejemplos](../recordatorios-y-ejemplos.md)

![Trazo de cuerpo completo en cuatro vistas, de frente, tres cuartos, perfil hacia la derecha y espalda.](trazo-vistas.jpg)

## Identidad visual

| Elemento | Referencia |
| --- | --- |
| Cabeza | Esfera de marfil mate con superficie lisa. La orientación se lee por la pose del cuerpo. |
| Torso | Volumen rectangular verde pino con esquinas redondeadas y ancho uniforme. |
| Extremidades | Brazos y piernas cilíndricos en verde salvia. Manos de marfil con forma ovalada y pies de bloque redondeado en verde pino. |
| Acabado | Textura mate discreta, sombras suaves y fondo marfil. Mobiliario gris grafito cuando el entorno ayude a entender la acción. |
| Identidad | Sin género, edad ni rasgos faciales asignados. Mantener la geometría sin cabello, vestuario o accesorios que sugieran esas características. Nombrar a Trazo por su nombre o como «la figura». |
| Referencia de color | Marfil `#F5F2E9`, verde pino `#3D5140`, salvia `#9DAC8D` y grafito `#55554F`. Son muestras orientativas para futuras ilustraciones. |

## Poses y uso

![Trazo en dos posiciones frente al mismo escritorio, con una inclinación leve hacia el teclado y luego con la espalda apoyada.](../../assets/trazo-cambio-de-posicion.jpg)

| Pose | Qué mostrar | Dónde se usa |
| --- | --- | --- |
| De pie en reposo | Pies apoyados, brazos bajos y ligeramente separados del torso. La lámina superior conserva las proporciones en las cuatro vistas. | Referencia para ilustraciones futuras. |
| Durante una tarea de escritorio | Vista lateral. Trazo está cerca del teclado, con el torso levemente inclinado y los pies apoyados. | Primer fotograma de la guía y vista inicial del aviso de pantalla. |
| Al cambiar de posición | Mantener la vista lateral y el mobiliario. Trazo apoya la espalda, deja descansar las manos sobre los muslos y relaja los hombros. | Segundo fotograma de la guía y demostración al iniciar la pausa. |

Mantén la escala del personaje entre poses. El encuadre debe incluir los apoyos relevantes para la acción, como los pies y el respaldo. Describe cada pose en el texto alternativo con un verbo concreto y deja la instrucción completa junto a la imagen. Con movimiento reducido, muestra la segunda pose directamente cuando se inicia la demostración.

## Generación de las ilustraciones

Se usó ImageGen integrado. La escena de escritorio se generó primero y se utilizó como referencia de identidad para la lámina de vistas.

- **Escena de escritorio.** Díptico horizontal 2:1 de estilo editorial, con dos mitades iguales y fondo marfil. En ambas se ve de perfil la misma figura geométrica sin género, con cabeza esférica sin rostro, torso verde pino, extremidades salvia y mobiliario grafito. A la izquierda se inclina levemente hacia el teclado. A la derecha apoya la espalda y deja descansar las manos sobre los muslos. Se mantienen escala, encuadre y los apoyos de los pies. Sin rótulos ni flechas.
- **Lámina de vistas.** Cuatro vistas de cuerpo completo a la misma escala y en el mismo fondo, de frente, tres cuartos, perfil derecho y espalda. Usar la escena de escritorio como referencia de proporciones, materiales y colores. Mostrar brazos bajos y pies apoyados, sin mobiliario ni elementos de texto.

<details>
<summary>Prompts originales de ImageGen</summary>

**Escena de escritorio**

```text
Use case: scientific-educational, a polished editorial product illustration for HealthyFocus, a Spanish-language focus and breaks app for adults.
Create ONE wide ~2:1 landscape diptych, two perfectly equal independent panels divided at exactly 50%, visually consistent but without a visible divider, on one solid warm pale ivory #F5F2E9 background.
Each panel must independently contain the same fully visible single simple faceless gender-neutral nonhuman geometric movement-dummy character, called “Trazo”, in the same side profile facing right, with the same chair, desk and standalone monitor in identical positions.
Simple retro-futurist geometry, matte ceramic with subtle grain, one perfectly round completely blank cream head, no neck facial features, rounded rectangular dark muted pine-green torso, simple segmented sage-green tubular arms and legs, rounded cream mitt end caps, dark pine rounded block feet.
Same proportions and look both panels.
No breasts, no human hair, no eyelashes, no lips, no skin and no clothes or gender signifiers, no face, no oversized cute eyes, no gender presentation, no comedy.
Clear clean silhouette, understated professional ergonomics editorial artwork, generous margins and spare flat graphite furniture.
Feet flat on the floor in both panels, hands relaxed.
LEFT panel: subtly leaning forward with the blank round head slightly in front of the shoulders, hands resting toward the front near keyboard.
RIGHT panel: torso supported by the chair back, head above the shoulders, shoulders naturally low, hands relaxed above the thighs.
Anatomically readable side profile from head to feet.
Illustrate two ordinary positions with a subtle clear change, not a slouch caricature.
There is no motion line, no text, no lettering, no arrows, no grid, no check marks, no warning marks, no labels, no icons, no shadows at outer edges.
Both pictures will be shown as stills in one CSS frame so each equal half must work on its own.
```

**Lámina de vistas**

```text
Use case: stylized-concept.
Design a professional production character sheet for “Trazo”, keeping identity and material consistent with the attached HealthyFocus posture illustration (use Image 1 as the character appearance reference, omit all furniture).
One wide 3:2 technical reference board.
Four equally sized full-body orthographic poses in a horizontal row, evenly distributed with generous whitespace: standing front view, standing three-quarter view, standing right-facing profile, standing back view.
Feet parallel and both arms hang relaxed just slightly away from the torso.
All figures same scale, exactly the same proportions and materials.
Trazo is an intentionally genderless abstract geometric movement mannequin, not a human: large perfectly round blank matte ivory head, featureless, simple rounded dark pine-green core/torso with uniform width, sage-green softly rounded tube-shaped limbs, ivory rounded mitt ends and dark pine simple block feet.
Smooth matte ceramic surface with subtle grain and soft ambient shadows on solid ivory background.
Reproduce the reference character, without creating details from a human body: no breasts or waist accent, no hair, no face or implied visor, no ears, no clothing, no gender signifiers, no comedic or childlike styling.
Minimal technical visual, quiet editorial print quality.
Level eye-height, parallel ground line alignment, ample outer margins, entire figures in frame.
No text, no titles, no swatches, no graphics, no design grids, no logos, no borders.
The accompanying Spanish Markdown file will label and describe the character.
```

</details>
