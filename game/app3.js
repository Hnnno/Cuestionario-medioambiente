const preguntasQuiz = [
    {
        pregunta: '¿Por qué no se puede reciclar una servilleta usada o con restos de comida?',
        opciones: [
            'Porque tienen un alto contenido de cloro que daña la maquinaria.',
            'Porque la grasa y los restos orgánicos contaminan el proceso de reciclaje del papel.',
            'Porque son demasiado delgadas y se rompen al mojarse.',
            'Porque solo el cartón grueso se puede reciclar.'
        ],
        respuestaCorrecta: 'Porque la grasa y los restos orgánicos contaminan el proceso de reciclaje del papel.',
        explicacion: 'Los aceites y restos de comida son contaminantes muy difíciles de eliminar en el proceso de reciclaje de papel, por lo que las servilletas sucias deben ir a la basura orgánica o compost.'
    },
    {
        pregunta: '¿En qué contenedor se deben depositar los envases de plástico (botellas, tapas, etc.)?',
        opciones: [
            'Contenedor azul (papel y cartón).',
            'Contenedor verde (vidrio).',
            'Contenedor amarillo (envases ligeros: plástico, latas, briks).',
            'Contenedor gris (resto).'
        ],
        respuestaCorrecta: 'Contenedor amarillo (envases ligeros: plástico, latas, briks).',
        explicacion: 'El contenedor amarillo está destinado a los envases de plástico, latas de metal y envases de tipo brik. Recuerda siempre enjuagarlos un poco.'
    },
    {
        pregunta: "El 'vidrio' (botellas, tarros) es 100% reciclable y puede reciclarse:",
        opciones: [
            'Solo una vez, luego pierde calidad.',
            'Un máximo de 10 veces.',
            'Infinitas veces sin perder sus propiedades.',
            'Solo si es de color verde.'
        ],
        respuestaCorrecta: 'Infinitas veces sin perder sus propiedades.',
        explicacion: 'El vidrio es uno de los materiales más sostenibles, ya que se puede reciclar repetidamente sin que pierda calidad ni cantidad.'
    }
];

const reglas = window.TrashStageReglas;
const almacenamiento = window.TrashStageAlmacenamiento;
const preguntaElement = document.querySelector('#pregunta');
const respuestasDiv = document.querySelector('#respuestas');
const enviarButton = document.querySelector('#enviar');
const resultadoDiv = document.querySelector('#resultado');
let resultadoTexto = document.querySelector('#resultado-texto');
const cuestionarioDiv = document.querySelector('#Cuestionario');
const reintentarBoton = document.querySelector('#reintentar');
const puntajeActualElemento = document.querySelector('#puntaje-actual');

let indicePreguntaActual = 0;
let seleccionUsuario = null;
let puedeSeleccionar = true;
let aciertos = 0;

function actualizarPuntajeVisible() {
    if (puntajeActualElemento) {
        puntajeActualElemento.textContent = reglas.formatearPuntajeQuiz(aciertos, reglas.TOTAL_PREGUNTAS_QUIZ);
    }
}

function limpiarResultado() {
    resultadoTexto.replaceChildren();
}

function agregarParrafo(texto, clase) {
    const parrafo = document.createElement('p');
    if (clase) parrafo.className = clase;
    parrafo.textContent = texto;
    resultadoTexto.appendChild(parrafo);
    return parrafo;
}

function cargarPregunta() {
    if (indicePreguntaActual >= preguntasQuiz.length) {
        mostrarMensajeFinal();
        return;
    }

    const preguntaActual = preguntasQuiz[indicePreguntaActual];

    preguntaElement.textContent = `P${indicePreguntaActual + 1}: ${preguntaActual.pregunta}`;
    respuestasDiv.replaceChildren();
    seleccionUsuario = null;
    puedeSeleccionar = true;

    resultadoDiv.classList.add('oculto');
    limpiarResultado();
    enviarButton.textContent = 'Responder';
    enviarButton.disabled = false;
    enviarButton.style.display = 'block';
    actualizarPuntajeVisible();

    preguntaActual.opciones.forEach((opcion) => {
        const botonOpcion = document.createElement('button');
        botonOpcion.type = 'button';
        botonOpcion.classList.add('opcion');
        botonOpcion.setAttribute('aria-pressed', 'false');
        botonOpcion.textContent = opcion;
        botonOpcion.addEventListener('click', () => seleccionarRespuesta(botonOpcion, opcion));
        respuestasDiv.appendChild(botonOpcion);
    });

    prepararBotonEnviar(verificarRespuesta);
}

function prepararBotonEnviar(handler) {
    enviarButton.removeEventListener('click', verificarRespuesta);
    enviarButton.removeEventListener('click', cargarSiguienteOChequearFinal);
    enviarButton.addEventListener('click', handler);
}

function seleccionarRespuesta(elementoSeleccionado, textoOpcion) {
    if (!puedeSeleccionar) return;

    respuestasDiv.querySelectorAll('.opcion').forEach((opcion) => {
        opcion.classList.remove('seleccionada');
        opcion.setAttribute('aria-pressed', 'false');
    });

    elementoSeleccionado.classList.add('seleccionada');
    elementoSeleccionado.setAttribute('aria-pressed', 'true');
    seleccionUsuario = textoOpcion;
}

function verificarRespuesta() {
    if (!puedeSeleccionar) return;

    if (!seleccionUsuario) {
        limpiarResultado();
        resultadoDiv.classList.remove('oculto');
        agregarParrafo('Seleccioná una respuesta antes de continuar.', 'aviso');
        return;
    }

    const preguntaActual = preguntasQuiz[indicePreguntaActual];
    const esCorrecta = reglas.evaluarRespuestaQuiz(seleccionUsuario, preguntaActual.respuestaCorrecta);
    const opcionesElementos = respuestasDiv.querySelectorAll('.opcion');

    enviarButton.disabled = true;
    puedeSeleccionar = false;

    if (esCorrecta) {
        aciertos += 1;
    }
    actualizarPuntajeVisible();

    opcionesElementos.forEach((opcion) => {
        opcion.disabled = true;
        const texto = opcion.textContent;
        opcion.replaceChildren();

        if (texto === preguntaActual.respuestaCorrecta) {
            opcion.classList.add('correcta');
            opcion.append('✔ Correcto: ', texto);
        } else if (opcion.classList.contains('seleccionada')) {
            opcion.classList.add('incorrecta');
            opcion.append('✖ Incorrecto: ', texto);
        } else {
            opcion.textContent = texto;
        }
    });

    limpiarResultado();
    resultadoDiv.classList.remove('oculto');

    if (esCorrecta) {
        agregarParrafo('✔ Correcto.', 'feedback-correcto');
        agregarParrafo(preguntaActual.explicacion, 'feedback-explicacion');
    } else {
        agregarParrafo('✖ Incorrecto. En este nivel no se pierde el progreso.', 'feedback-incorrecto');
        agregarParrafo(`La respuesta correcta era: ${preguntaActual.respuestaCorrecta}`, 'feedback-respuesta');
        agregarParrafo(preguntaActual.explicacion, 'feedback-explicacion');
    }

    enviarButton.textContent = indicePreguntaActual === preguntasQuiz.length - 1
        ? 'Ver resultado'
        : 'Siguiente pregunta';
    enviarButton.disabled = false;
    prepararBotonEnviar(cargarSiguienteOChequearFinal);
}

function cargarSiguienteOChequearFinal() {
    indicePreguntaActual += 1;
    cargarPregunta();
}

function textoPuntajeNivel(valor) {
    return valor == null ? 'sin registrar' : String(valor);
}

function mostrarMensajeFinal() {
    cuestionarioDiv.classList.add('oculto');
    enviarButton.style.display = 'none';

    resultadoDiv.replaceChildren();
    resultadoDiv.classList.remove('oculto');
    resultadoDiv.style.textAlign = 'center';

    const titulo = document.createElement('h2');
    titulo.textContent = 'Resultado del cuestionario';
    resultadoDiv.appendChild(titulo);

    const puntaje = document.createElement('p');
    puntaje.className = 'puntaje-final';
    puntaje.textContent = `Puntaje: ${reglas.formatearPuntajeQuiz(aciertos, preguntasQuiz.length)}`;
    resultadoDiv.appendChild(puntaje);

    const resumen = almacenamiento ? almacenamiento.leerResumen() : { nivel1: null, nivel2: null, nivel3: null };
    const resumenTexto = document.createElement('p');
    resumenTexto.className = 'resumen-niveles';
    resumenTexto.textContent = `Mejores puntajes — Nivel 1: ${textoPuntajeNivel(resumen.nivel1)}. Nivel 2: ${textoPuntajeNivel(resumen.nivel2)}.`;
    resultadoDiv.appendChild(resumenTexto);

    const cierre = document.createElement('p');
    cierre.textContent = '¡Felicidades por completar el cuestionario! Sigamos avanzando como sociedad hacia un futuro más prometedor y sano.';
    resultadoDiv.appendChild(cierre);

    const img = document.createElement('img');
    img.src = '../imagenes/banana.gif';
    img.alt = 'Banana celebrando';
    img.className = 'imagen-final';
    resultadoDiv.appendChild(img);

    if (almacenamiento) {
        almacenamiento.guardarPuntaje('nivel3', aciertos);
    }
}

function restaurarPanelResultado() {
    resultadoDiv.replaceChildren();
    resultadoDiv.style.textAlign = '';

    const titulo = document.createElement('h2');
    titulo.textContent = 'Retroalimentación';
    resultadoDiv.appendChild(titulo);

    const texto = document.createElement('div');
    texto.id = 'resultado-texto';
    texto.textContent = 'Estado de la respuesta';
    resultadoDiv.appendChild(texto);
    resultadoTexto = texto;
}

function reiniciarCuestionario() {
    indicePreguntaActual = 0;
    seleccionUsuario = null;
    puedeSeleccionar = true;
    aciertos = 0;
    cuestionarioDiv.classList.remove('oculto');
    restaurarPanelResultado();
    resultadoDiv.classList.add('oculto');
    enviarButton.style.display = 'block';
    prepararBotonEnviar(verificarRespuesta);
    cargarPregunta();
}

if (reintentarBoton) {
    reintentarBoton.addEventListener('click', reiniciarCuestionario);
}

cargarPregunta();
