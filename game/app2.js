document.addEventListener('DOMContentLoaded', () => {
    const reglas = window.TrashStageReglas;
    window.TrashStageClasificacion.iniciarNivelClasificacion({
        nivel: 'nivel2',
        tiempoInicial: reglas.TIEMPO_NIVEL_2,
        evaluar: (contexto) => reglas.evaluarDepositoNivel2(contexto)
    });
});
