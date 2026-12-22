const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const reglas = require('../game/reglas.js');
const almacenamiento = require('../game/almacenamiento.js');

describe('reglas de puntuación', () => {
    it('otorga al menos 2 puntos aunque quede poco tiempo', () => {
        assert.equal(reglas.calcularPuntosPorTiempo(0, reglas.TIEMPO_NIVEL_1), 2);
        assert.equal(reglas.calcularPuntosPorTiempo(60, 60), 10);
    });

    it('nunca deja el puntaje por debajo de 0', () => {
        assert.equal(reglas.aplicarPenalizacion(3, 5), 0);
        assert.equal(reglas.aplicarPenalizacion(20, 15), 5);
    });

    it('en nivel 1 un acierto retira el ítem y un error lo conserva', () => {
        const acierto = reglas.evaluarDepositoNivel1({
            tipoItem: 'papel',
            tipoContenedor: 'papel',
            tiempoRestante: 60,
            tiempoInicial: 60,
            puntuacion: 0
        });
        assert.equal(acierto.correcto, true);
        assert.equal(acierto.retirarItem, true);
        assert.equal(acierto.puntuacion, 10);

        const error = reglas.evaluarDepositoNivel1({
            tipoItem: 'papel',
            tipoContenedor: 'vidrio',
            tiempoRestante: 50,
            tiempoInicial: 60,
            puntuacion: 10
        });
        assert.equal(error.correcto, false);
        assert.equal(error.retirarItem, false);
        assert.equal(error.puntuacion, 5);
    });
});

describe('reglas de contaminación y reinicio del nivel 2', () => {
    it('usa la clave no_reciclable y no contamina ese contenedor', () => {
        assert.equal(reglas.TIPO_NO_RECICLABLE, 'no_reciclable');
        assert.equal(reglas.contenedorPuedeContaminarse('no_reciclable'), false);
        assert.equal(reglas.contenedorPuedeContaminarse('papel'), true);

        const resultado = reglas.evaluarDepositoNivel2({
            tipoItem: 'papel',
            tipoContenedor: 'no_reciclable',
            contenedorContaminado: false,
            tiempoRestante: 70,
            tiempoInicial: 70,
            puntuacion: 20,
            errores: 0
        });
        assert.equal(resultado.correcto, false);
        assert.equal(resultado.contaminar, false);
        assert.equal(resultado.errores, 1);
        assert.equal(resultado.reiniciar, false);
    });

    it('acepta un residuo no reciclable en el contenedor no_reciclable', () => {
        const resultado = reglas.evaluarDepositoNivel2({
            tipoItem: 'no_reciclable',
            tipoContenedor: 'no_reciclable',
            contenedorContaminado: false,
            tiempoRestante: 70,
            tiempoInicial: 70,
            puntuacion: 0,
            errores: 0
        });
        assert.equal(resultado.correcto, true);
        assert.equal(resultado.retirarItem, true);
        assert.equal(resultado.puntuacion, 10);
    });

    it('si el contenedor está contaminado no destruye el ítem ni cambia el puntaje', () => {
        const resultado = reglas.evaluarDepositoNivel2({
            tipoItem: 'vidrio',
            tipoContenedor: 'vidrio',
            contenedorContaminado: true,
            tiempoRestante: 40,
            tiempoInicial: 70,
            puntuacion: 18,
            errores: 1
        });
        assert.equal(resultado.retirarItem, false);
        assert.equal(resultado.puntuacion, 18);
        assert.equal(resultado.errores, 1);
        assert.match(resultado.mensaje, /contaminado/i);
    });

    it('reinicia al tercer error', () => {
        const resultado = reglas.evaluarDepositoNivel2({
            tipoItem: 'papel',
            tipoContenedor: 'vidrio',
            contenedorContaminado: false,
            tiempoRestante: 30,
            tiempoInicial: 70,
            puntuacion: 12,
            errores: 2
        });
        assert.equal(resultado.errores, 3);
        assert.equal(resultado.reiniciar, true);
        assert.equal(resultado.contaminar, true);
        assert.match(resultado.mensaje, /reiniciará/);
    });

    it('expone un único tiempo inicial para el nivel 2', () => {
        assert.equal(reglas.TIEMPO_NIVEL_2, 70);
        assert.equal(reglas.TIEMPO_NIVEL_1, 60);
    });
});

describe('cuestionario', () => {
    it('evalúa aciertos y formatea el puntaje final', () => {
        assert.equal(reglas.evaluarRespuestaQuiz('A', 'A'), true);
        assert.equal(reglas.evaluarRespuestaQuiz('A', 'B'), false);
        assert.equal(reglas.formatearPuntajeQuiz(2, 3), '2 de 3');
        assert.equal(reglas.TOTAL_PREGUNTAS_QUIZ, 3);
    });
});

describe('almacenamiento seguro', () => {
    function crearStorageMock() {
        const datos = new Map();
        return {
            getItem(clave) {
                return datos.has(clave) ? datos.get(clave) : null;
            },
            setItem(clave, valor) {
                datos.set(clave, String(valor));
            },
            removeItem(clave) {
                datos.delete(clave);
            }
        };
    }

    it('guarda el mejor puntaje y lee el resumen', () => {
        const storage = crearStorageMock();
        assert.equal(almacenamiento.guardarPuntaje('nivel1', 12, storage), true);
        assert.equal(almacenamiento.guardarPuntaje('nivel1', 8, storage), true);
        assert.equal(almacenamiento.leerPuntaje('nivel1', storage), 12);
        almacenamiento.guardarPuntaje('nivel2', 20, storage);
        almacenamiento.guardarPuntaje('nivel3', 2, storage);
        assert.deepEqual(almacenamiento.leerResumen(storage), {
            nivel1: 12,
            nivel2: 20,
            nivel3: 2
        });
    });

    it('no lanza error si localStorage está deshabilitado', () => {
        const storageRoto = {
            getItem() {
                throw new Error('bloqueado');
            },
            setItem() {
                throw new Error('bloqueado');
            },
            removeItem() {
                throw new Error('bloqueado');
            }
        };
        assert.equal(almacenamiento.almacenamientoDisponible(storageRoto), false);
        assert.equal(almacenamiento.guardarPuntaje('nivel1', 10, storageRoto), false);
        assert.equal(almacenamiento.leerPuntaje('nivel1', storageRoto), null);
    });
});
