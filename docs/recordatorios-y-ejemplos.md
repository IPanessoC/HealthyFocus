# Recordatorios y ejemplos de HealthyFocus

Los recordatorios indican una acción concreta y, cuando corresponde, cuánto tiempo dura. El aviso muestra la instrucción antes de la ilustración. Los ejemplos visuales complementan las instrucciones escritas. [Ficha de Trazo](characters/trazo.md)

## Recordatorio de la semana

En la pantalla principal aparece un recordatorio por semana. El ciclo recorre estos siete mensajes en orden. [Texto y rotación](../js/daily/view.mjs)

| Mensaje | Cuándo se aplica |
| --- | --- |
| Antes de iniciar el cronómetro, elige la tarea a la que dedicarás esta sesión. | Al preparar un bloque de trabajo, identifica qué tarea vas a hacer primero. |
| Revisa «Mis pausas» y elige las rutinas que se adapten a tu espacio de trabajo. | Al cambiar de lugar o de tipo de trabajo, revisa el entorno y las opciones de movimiento disponibles. |
| Entre dos tareas con pantalla, aparta la vista y mira un objeto lejano. | Al terminar una tarea, aprovecha la transición antes de abrir la siguiente. |
| Durante la próxima pausa, suelta el teclado y cambia de posición con comodidad. | En una sesión de escritorio, deja de teclear un momento y cambia de apoyo o de postura. |
| Si un aviso llega en mal momento, usa «Posponer 5 min» y retoma la tarea. | Si necesitas terminar una acción antes de la pausa, aplaza el aviso cinco minutos de enfoque. |
| Al terminar una pausa, márcala como hecha para registrarla en tu balance. | Usa la acción de confirmación del diálogo al completar una rutina. |
| Al terminar la semana, revisa tu balance y elige en qué momento harás una pausa la próxima vez. | Usa el historial para elegir un momento concreto, como una transición entre tareas. |

## Avisos del cronómetro

Los minutos corresponden al tiempo de enfoque acumulado. El ciclo se repite después de los 120 minutos. En cada aviso puedes iniciar la rutina, posponerla 5 minutos de enfoque o saltarla. Cuando termina el temporizador de la pausa, el diálogo permite confirmarla o volver al enfoque. [Calendario de avisos](../js/pausas.js) · [Planes por entorno](../js/pause-plans.mjs)

| Momento | Aviso | Duración y acción |
| --- | --- | --- |
| Al iniciar y en los minutos 15, 45, 75 y 105 | Cambio de posición | 30 s. En oficina o trabajo remoto, «Suelta el teclado, cambia de posición con comodidad y aparta la vista de la pantalla.» En espacio abierto sedentario, «Cambia de posición de forma cómoda y suelta los hombros.» En trabajo físico o de pie, «Si puedes, cambia de apoyo o siéntate en un lugar seguro.» |
| Minuto 30 | Micropausa de 1 minuto | 60 s. Haz un cambio breve de actividad según el entorno. |
| Minuto 60 | Micropausa de 2 minutos | 120 s. Haz una rutina corta de movilidad o recuperación según el entorno. |
| Minuto 90 | Pausa activa en oficina, pausa activa en casa, pausa en espacio abierto o pausa de descarga | 5 min en oficina, 7 min en trabajo remoto, 10 min en espacio abierto sedentario o 5 min en trabajo físico o de pie. |
| Minuto 120 | Pausa larga en oficina, en casa, en espacio abierto o pausa de descarga | 10 min. Sigue la secuencia del entorno seleccionado. |

### Micropausas

Cada fila muestra los pasos en el orden de la rutina. En oficina y trabajo remoto se puede elegir la familia de la micropausa. [Preferencias y selección de rutinas](../js/pausas.js)

| Duración | Entorno y familia | Secuencia |
| --- | --- | --- |
| 1 min | Oficina o trabajo remoto · Movimiento | Caminata suave (40 s) y descanso visual (20 s). Con la opción sentada, haz marcha sentada durante los primeros 40 s. |
| 1 min | Oficina o trabajo remoto · Escritorio | Manos y antebrazos (40 s) y descanso visual (20 s). |
| 1 min | Espacio abierto · trabajo sedentario | Caminata suave por un trayecto seguro o marcha sentada (60 s). |
| 1 min | Espacio abierto · trabajo físico o de pie | Descanso con apoyo en un lugar seguro (60 s). |
| 2 min | Oficina o trabajo remoto · Movimiento | Caminata suave o marcha sentada (60 s), hombros (30 s), manos y antebrazos (30 s). |
| 2 min | Oficina o trabajo remoto · Escritorio | Hombros (30 s), manos y antebrazos (40 s), tobillos con apoyo sentado (30 s) y descanso visual (20 s). |
| 2 min | Espacio abierto · trabajo sedentario | Caminata suave por un trayecto seguro o marcha sentada (120 s). |
| 2 min | Espacio abierto · trabajo físico o de pie | Descanso con apoyo en un lugar seguro (120 s). |

### Pausas de los minutos 90 y 120

Los tramos que se añaden en la pausa larga van después de la secuencia indicada. En espacios abiertos, la aplicación indica priorizar reposo, sombra y agua si hace calor intenso. [Secuencias y notas en la aplicación](../js/pause-plans.mjs)

| Entorno | Minuto 90 | Minuto 120 |
| --- | --- | --- |
| Oficina | Caminata suave (120 s), hombros (30 s), cuello (30 s), manos y antebrazos (60 s), elevación de talones (40 s) y descanso visual (20 s). Con la opción sentada, sustituye la caminata por marcha sentada y las elevaciones por tobillos con apoyo sentado. | Repite la secuencia de oficina. Añade caminata suave (150 s), sentarse y levantarse (90 s) y apertura suave de pecho (60 s). Con la opción sentada, los dos primeros tramos añadidos son de marcha sentada. |
| Trabajo remoto | Caminata suave (120 s), sentarse y levantarse (90 s), movilidad de espalda alta (90 s), flexiones en pared (60 s), caminata suave (40 s) y descanso visual (20 s). Con la opción sentada, haz marcha sentada en los tramos de caminata y de silla, y manos y antebrazos en el tramo de las flexiones. | Repite la secuencia de trabajo remoto. Añade caminata suave o marcha sentada (120 s) y apertura suave de pecho (60 s). |
| Espacio abierto · trabajo sedentario | Inicio gradual (120 s), caminata suave (300 s), pasos laterales (60 s), elevación de talones (60 s) y vuelta a la calma (60 s). Con la opción sentada, haz marcha sentada en los dos primeros tramos, hombros en el tercero, tobillos con apoyo sentado en el cuarto y descanso al final. | Usa la secuencia del minuto 90 para tu opción de movilidad. Cierra con apertura suave de pecho (60 s) en lugar de la vuelta a la calma o el descanso. |
| Espacio abierto · trabajo físico o de pie | Descansa con apoyo (120 s), mueve los tobillos con apoyo sentado si te resulta cómodo (60 s) y vuelve a descansar (120 s). | Descansa con apoyo en un lugar seguro (600 s). |

### Instrucciones de los pasos

| Paso | Ejecución |
| --- | --- |
| Inicio gradual | Empieza a caminar despacio con pasos cortos por un tramo seguro. |
| Caminata suave | Camina por una ruta plana y despejada, a un ritmo que te permita hablar en frases completas. |
| Marcha sentada | Con apoyo estable, levanta un pie unos centímetros y bájalo con control. Alterna hasta 5 veces por lado y descansa. Si levantar los pies cuesta, mueve los tobillos o los brazos con suavidad. |
| Hombros | De pie o con apoyo sentado, haz 5 círculos pequeños de hombros hacia atrás. Deja descansar los brazos y respira con normalidad. |
| Cuello | Mira al frente. Gira la cabeza despacio a un lado, vuelve al centro y alterna hasta 3 veces por lado en un rango cómodo. |
| Manos y antebrazos | Acerca los codos al cuerpo, abre y cierra las manos suavemente 8 veces y gira las palmas hacia arriba y abajo 6 veces con las muñecas relajadas. |
| Elevación de talones | Apoya las manos en una superficie fija. Eleva y baja ambos talones con suavidad de 6 a 8 veces. |
| Tobillos con apoyo sentado | Con los pies en el suelo y apoyo estable, levanta las puntas con los talones apoyados. Alterna con levantar los talones apoyando las puntas. Haz de 6 a 8 alternancias y descansa. |
| Descanso visual | Aparta la vista de la pantalla, mira un objeto lejano y parpadea con naturalidad. |
| Movilidad de espalda alta | Con los pies apoyados y los brazos cruzados sobre el pecho, gira el pecho suavemente. Mantén entre 2 y 3 segundos, vuelve al centro y alterna hasta 4 veces por lado. |
| Sentarse y levantarse | Usa una silla firme sin ruedas. Apoya los pies al ancho de las caderas, inclínate un poco hacia delante y levántate. Vuelve a sentarte despacio. Repite de 5 a 8 veces y descansa. |
| Flexiones en pared | Apoya las palmas en la pared a la altura del pecho. Dobla los codos para acercarte y empuja para volver. Haz de 5 a 8 repeticiones en un rango cómodo. |
| Pasos laterales | En suelo plano y firme, da dos pasos cortos a cada lado con los pies separados. Si el suelo es irregular o cuesta mantener el equilibrio, continúa por el tramo seguro de la caminata. |
| Apertura suave de pecho | Con los brazos bajos, lleva los hombros un poco atrás hasta notar una tensión leve. Mantén de 5 a 10 segundos, suelta y repite hasta 3 veces. |
| Vuelta a la calma | Reduce el ritmo de la caminata o descansa con apoyo. |
| Descanso | Descansa con apoyo en un lugar seguro. Si hace calor, busca sombra o un lugar fresco y toma agua. |

## Ejemplos y materiales de diseño

### Guía de postura y aviso frente a la pantalla

La guía está disponible junto al cronómetro. Trazo empieza con una inclinación leve hacia el teclado. En la segunda pose, la figura se apoya en el respaldo y descansa las manos sobre los muslos. La guía pide apoyar los pies, ajustar la pantalla para verla con comodidad y variar de posición. El botón «Repetir demostración» permite volver a ver el cambio.

En el aviso de 30 segundos de oficina y trabajo remoto, la ilustración muestra la primera pose mientras se ofrece la pausa y cambia a la segunda al pulsar «Hacer ahora». Con movimiento reducido se muestra directamente la segunda pose al iniciar la demostración. El aviso de espacio abierto presenta la instrucción correspondiente al entorno en texto. [Guía y aviso en la aplicación](../index.html) · [Ficha de Trazo](characters/trazo.md)

### Prototipo del flujo de pausas

El prototipo abre la guía al iniciar por primera vez y ofrece un cambio de posición de 30 segundos en el primer aviso, a los 15 minutos de enfoque. Los avisos siguientes proponen uno de estos ejemplos de 2 minutos según las familias elegidas. [Prototipo](../prototipo-ux.html) · [Catálogo de ejercicios del prototipo](../js/exercise-families.mjs)

| Familia | Ejemplo | Instrucción |
| --- | --- | --- |
| Escritorio | Descanso visual | Aparta la vista de la pantalla y dedica un momento a mirar a lo lejos. |
| Escritorio | Soltar las manos | Suelta el teclado y abre y cierra las manos despacio, sin apretar. |
| Movimiento | Caminar un momento | Si tienes espacio, ponte de pie y da unos pasos a tu ritmo. |
| Movimiento | Mover los hombros | De pie o con apoyo sentado, mueve los hombros lentamente dentro de un rango cómodo. |

### Maquetas de diseño

| Ejemplo | Descripción |
| --- | --- |
| [Cambio de posición en la maqueta de paletas](../output/healthyfocus-paletas.html) | Tarjeta de pausa breve de 30 segundos. Indica soltar el teclado, cambiar de posición con comodidad y apartar la vista. Las dos paletas muestran el mismo texto y las mismas acciones de iniciar, posponer y saltar. |
| [Apertura suave de tai chi en la maqueta de preferencias](../output/mis-pausas-tai-chi.html) | Ejemplo de 2 minutos para la maqueta. Coloca los pies aproximadamente al ancho de los hombros y deja descansar los brazos (15 s). Sube los brazos despacio hacia delante hasta una altura cómoda y bájalos con suavidad (90 s). Vuelve a dejar los brazos a los lados y respira con naturalidad (15 s). |

### Ilustraciones de archivo

Estos recursos se conservan como material de referencia. Los pasos del producto están detallados en los planes por entorno.

| Recurso | Descripción |
| --- | --- |
| [Postura inicial](../assets/postura-inicial.png) | Figura lineal sentada ante una pantalla con la espalda cerca del respaldo y los pies apoyados. |
| [Micropausa de 1 minuto](../assets/micro-pausa-1min.png) | Figura lineal que pasa de ponerse de pie a mover un tobillo y dar un paso corto. |
| [Micropausa de 2 minutos](../assets/micro-pausa-2min.png) | Figura lineal que muestra círculos de hombros, inclinación lateral de la cabeza y apertura y cierre de manos. |
| [Pausa activa de 5 minutos](../assets/pausa-activa-5min.png) | Figura lineal que usa una silla como apoyo para elevar talones, flexionar la cadera y dar un paso atrás. |
| [Pausa larga](../assets/pausa-larga.png) | Figura lineal que se aleja del escritorio, toma agua y descansa con las piernas apoyadas. |
