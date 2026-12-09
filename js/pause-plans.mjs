export const entornos = {
  oficina: 'Oficina',
  remoto: 'Trabajo remoto',
  exterior: 'Espacio abierto · trabajo sedentario',
  campo: 'Espacio abierto · trabajo físico o de pie',
};

const bloque = (segundos, titulo, instruccion) => ({ segundos, titulo, instruccion });

const caminar = (segundos) => bloque(segundos, 'Caminata suave',
  'Camina por una ruta plana y despejada a un ritmo que te permita hablar en frases completas.');
const marchaSentada = (segundos) => bloque(segundos, 'Marcha sentada',
  'Con apoyo estable, levanta un pie unos centímetros y bájalo con control. Alterna hasta 5 veces por lado y descansa. Si te cuesta levantar los pies, mueve los tobillos o los brazos con suavidad.');
const hombros = (segundos) => bloque(segundos, 'Hombros',
  'De pie o sentado con apoyo, haz 5 círculos pequeños de hombros hacia atrás. Deja caer los brazos y respira con normalidad.');
const cuello = (segundos) => bloque(segundos, 'Cuello',
  'Mira al frente y gira la cabeza lentamente a un lado. Vuelve al centro y alterna, hasta 3 veces por lado en un rango cómodo.');
const manos = (segundos) => bloque(segundos, 'Manos y antebrazos',
  'Acerca los codos al cuerpo. Abre y cierra suavemente las manos 8 veces. Gira las palmas hacia arriba y hacia abajo 6 veces con las muñecas relajadas.');
const talones = (segundos) => bloque(segundos, 'Elevación de talones',
  'Apoya las manos en una superficie fija. Eleva ambos talones y bájalos despacio, de 6 a 8 veces.');
const tobillos = (segundos) => bloque(segundos, 'Tobillos sentado',
  'Con apoyo estable y los pies en el suelo, levanta las puntas con los talones apoyados. Luego levanta los talones con las puntas apoyadas. Alterna de 6 a 8 veces y descansa.');
const vista = bloque(20, 'Descanso visual',
  'Aparta la vista de la pantalla y mira un objeto lejano. Parpadea con naturalidad.');
const rotar = bloque(90, 'Movilidad de espalda alta',
  'Siéntate con los pies apoyados y cruza los brazos sobre el pecho. Gira el pecho suavemente, mantén 2 a 3 segundos, vuelve al centro y alterna hasta 4 veces por lado.');
const levantarse = bloque(90, 'Sentarse y levantarse',
  'Usa una silla firme sin ruedas. Con los pies al ancho de las caderas, inclínate un poco hacia delante, levántate y vuelve a sentarte despacio. Haz de 5 a 8 repeticiones y descansa.');
const pared = bloque(60, 'Flexiones en pared',
  'Apoya las palmas en la pared a la altura del pecho. Dobla los codos para acercarte y empuja para volver. Haz de 5 a 8 repeticiones en un rango cómodo.');
const pecho = bloque(60, 'Apertura suave de pecho',
  'Con los brazos bajos, lleva los hombros un poco atrás hasta sentir una tensión leve en el pecho. Mantén 5 a 10 segundos, suelta y repite hasta 3 veces.');
const lateral = bloque(60, 'Pasos laterales',
  'Solo en terreno plano y firme, da dos pasos cortos a cada lado sin cruzar los pies. Si el suelo es irregular o te cuesta mantener el equilibrio, sigue caminando por el tramo seguro.');
const reposo = (segundos) => bloque(segundos, 'Descanso',
  'Descansa con apoyo en un lugar seguro. Si hace calor, busca sombra o un lugar fresco y toma agua.');

function plan(titulo, bloques, nota = '') {
  return { titulo, bloques, nota, duracionSeg: bloques.reduce((total, paso) => total + paso.segundos, 0) };
}

export function crearPausa(tipo, entorno, sentado) {
  const mover = sentado ? marchaSentada : caminar;
  const piernas = sentado ? tobillos : talones;
  const exterior = entorno === 'exterior' || entorno === 'campo';
  const campo = entorno === 'campo';

  if (tipo === 'postura') {
    const instruccion = campo ? 'Si puedes, cambia de apoyo o siéntate en un lugar seguro.'
      : exterior ? 'Cambia de posición de forma cómoda y suelta los hombros.'
        : 'Suelta el teclado, cambia de posición con comodidad y aparta la vista de la pantalla.';
    return plan('Cambio de posición', [bloque(30, 'Cambia de posición', instruccion)]);
  }

  if (tipo === 'micro1' || tipo === 'micro2') {
    const corta = tipo === 'micro1';
    const titulo = corta ? 'Micropausa de 1 minuto' : 'Micropausa de 2 minutos';
    const segundos = corta ? 60 : 120;
    if (campo) return plan(titulo, [reposo(segundos)]);
    if (exterior) return plan(titulo, [mover(segundos)], 'Busca un trayecto seguro. Con calor intenso, prioriza descanso a la sombra y agua.');
    const pasos = corta ? [mover(40), vista] : [mover(60), hombros(30), manos(30)];
    const movimiento = plan(titulo, pasos);
    return {
      ...movimiento,
      variantes: {
        movement: movimiento,
        desk: plan(titulo, corta ? [manos(40), vista] : [hombros(30), manos(40), tobillos(30), vista]),
      },
    };
  }

  const larga = tipo === 'larga';
  if (campo) {
    return plan('Pausa de descarga', larga ? [reposo(600)] : [reposo(120), tobillos(60), reposo(120)],
      'Si tu jornada ya exige caminar, estar de pie o cargar peso, usa este tiempo para recuperarte. Con calor intenso, prioriza reposo, sombra y agua.');
  }

  if (exterior) {
    const inicio = sentado ? mover(120) : bloque(120, 'Inicio gradual', 'Camina despacio por un tramo seguro con pasos cortos.');
    const cierre = sentado ? reposo(60) : bloque(60, 'Vuelta a la calma', 'Baja el ritmo de la caminata o descansa con apoyo.');
    return plan(larga ? 'Pausa larga en espacio abierto' : 'Pausa en espacio abierto',
      [inicio, mover(300), sentado ? hombros(60) : lateral, piernas(60), larga ? pecho : cierre],
      'Usa una ruta accesible y un piso firme. Con calor intenso, cambia a descanso a la sombra y toma agua.');
  }

  if (entorno === 'remoto') {
    const pasos = [mover(120), sentado ? marchaSentada(90) : levantarse, rotar, sentado ? manos(60) : pared, mover(40), vista];
    return plan(larga ? 'Pausa larga en casa' : 'Pausa activa en casa', larga ? [...pasos, mover(120), pecho] : pasos);
  }

  const oficina = [mover(120), hombros(30), cuello(30), manos(60), piernas(40), vista];
  return plan(larga ? 'Pausa larga en oficina' : 'Pausa activa en oficina', larga
    ? [...oficina, mover(150), sentado ? marchaSentada(90) : levantarse, pecho] : oficina);
}
