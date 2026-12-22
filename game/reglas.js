(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.TrashStageReglas = factory();
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const TIEMPO_NIVEL_1 = 60;
    const TIEMPO_NIVEL_2 = 70;
    const MAX_ERRORES_NIVEL_2 = 3;
    const PUNTOS_BASE = 10;
    const PUNTOS_MINIMOS = 2;
    const PENALIZACION_NIVEL_1 = 5;
    const PENALIZACION_NIVEL_2 = 15;
    const TIPOS_RECICLABLES = ['papel', 'vidrio', 'plastico', 'organico'];
    const TIPO_NO_RECICLABLE = 'no_reciclable';
    const TOTAL_PREGUNTAS_QUIZ = 3;

    function calcularPuntosPorTiempo(tiempoRestante, tiempoInicial) {
        const factor = tiempoInicial > 0 ? tiempoRestante / tiempoInicial : 0;
        return Math.max(PUNTOS_MINIMOS, Math.round(PUNTOS_BASE * factor));
    }

    function aplicarPenalizacion(puntuacion, penalizacion) {
        return Math.max(0, puntuacion - penalizacion);
    }

    function contenedorPuedeContaminarse(tipoContenedor) {
        return TIPOS_RECICLABLES.includes(tipoContenedor);
    }

    function evaluarDepositoNivel1({
        tipoItem,
        tipoContenedor,
        tiempoRestante,
        tiempoInicial,
        puntuacion
    }) {
        if (tipoItem === tipoContenedor) {
            const puntosGanados = calcularPuntosPorTiempo(tiempoRestante, tiempoInicial);
            return {
                correcto: true,
                retirarItem: true,
                puntosGanados,
                puntuacion: puntuacion + puntosGanados,
                mensaje: 'Correcto: el residuo fue al contenedor adecuado.'
            };
        }

        return {
            correcto: false,
            retirarItem: false,
            puntosGanados: 0,
            puntuacion: aplicarPenalizacion(puntuacion, PENALIZACION_NIVEL_1),
            mensaje: 'Incorrecto: ese residuo no corresponde a este contenedor. El ítem sigue disponible.'
        };
    }

    function evaluarDepositoNivel2({
        tipoItem,
        tipoContenedor,
        contenedorContaminado,
        tiempoRestante,
        tiempoInicial,
        puntuacion,
        errores
    }) {
        if (tipoItem === tipoContenedor) {
            if (contenedorContaminado) {
                return {
                    correcto: false,
                    retirarItem: false,
                    contaminar: false,
                    puntosGanados: 0,
                    puntuacion,
                    errores,
                    reiniciar: false,
                    mensaje: 'Este contenedor está contaminado. El residuo no se depositó y no se sumaron ni restaron puntos. Usá Reintentar o esperá el reinicio si llegás a 3 errores.'
                };
            }

            const puntosGanados = calcularPuntosPorTiempo(tiempoRestante, tiempoInicial);
            return {
                correcto: true,
                retirarItem: true,
                contaminar: false,
                puntosGanados,
                puntuacion: puntuacion + puntosGanados,
                errores,
                reiniciar: false,
                mensaje: 'Correcto: clasificación adecuada.'
            };
        }

        const nuevosErrores = errores + 1;
        const contaminar = contenedorPuedeContaminarse(tipoContenedor) && !contenedorContaminado;
        const reiniciar = nuevosErrores >= MAX_ERRORES_NIVEL_2;
        let mensaje;

        if (reiniciar) {
            mensaje = `Incorrecto. Llegaste a ${MAX_ERRORES_NIVEL_2} errores: el nivel se reiniciará.`;
        } else if (contaminar) {
            mensaje = `Incorrecto. El contenedor quedó contaminado. Errores: ${nuevosErrores} de ${MAX_ERRORES_NIVEL_2}.`;
        } else {
            mensaje = `Incorrecto. Errores: ${nuevosErrores} de ${MAX_ERRORES_NIVEL_2}.`;
        }

        return {
            correcto: false,
            retirarItem: false,
            contaminar,
            puntosGanados: 0,
            puntuacion: aplicarPenalizacion(puntuacion, PENALIZACION_NIVEL_2),
            errores: nuevosErrores,
            reiniciar,
            mensaje
        };
    }

    function evaluarRespuestaQuiz(seleccion, respuestaCorrecta) {
        return seleccion === respuestaCorrecta;
    }

    function formatearPuntajeQuiz(aciertos, total) {
        return `${aciertos} de ${total}`;
    }

    return {
        TIEMPO_NIVEL_1,
        TIEMPO_NIVEL_2,
        MAX_ERRORES_NIVEL_2,
        PUNTOS_BASE,
        PUNTOS_MINIMOS,
        PENALIZACION_NIVEL_1,
        PENALIZACION_NIVEL_2,
        TIPOS_RECICLABLES,
        TIPO_NO_RECICLABLE,
        TOTAL_PREGUNTAS_QUIZ,
        calcularPuntosPorTiempo,
        aplicarPenalizacion,
        contenedorPuedeContaminarse,
        evaluarDepositoNivel1,
        evaluarDepositoNivel2,
        evaluarRespuestaQuiz,
        formatearPuntajeQuiz
    };
});
