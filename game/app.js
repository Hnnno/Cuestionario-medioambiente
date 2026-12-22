document.addEventListener('DOMContentLoaded', () => {
    const reglas = window.TrashStageReglas;
    window.TrashStageClasificacion.iniciarNivelClasificacion({
        nivel: 'nivel1',
        tiempoInicial: reglas.TIEMPO_NIVEL_1,
        evaluar: (contexto) => reglas.evaluarDepositoNivel1(contexto)
    });
});
