const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const archivosJs = [
    'game/reglas.js',
    'game/almacenamiento.js',
    'game/clasificacion.js',
    'game/app.js',
    'game/app2.js',
    'game/app3.js'
];

describe('sintaxis de JavaScript', () => {
    for (const relativo of archivosJs) {
        it(`node --check ${relativo}`, () => {
            execFileSync(process.execPath, ['--check', path.join(raiz, relativo)], {
                stdio: 'pipe'
            });
        });
    }

    it('app2.js unifica no_reciclable y no usa rechazo', () => {
        const reglas = fs.readFileSync(path.join(raiz, 'game/reglas.js'), 'utf8');
        const app2 = fs.readFileSync(path.join(raiz, 'game/app2.js'), 'utf8');
        const html = fs.readFileSync(path.join(raiz, 'game/segundonivel.html'), 'utf8');
        assert.match(html, /data-tipo="no_reciclable"/);
        assert.match(html, /data-acepta="no_reciclable"/);
        assert.match(reglas, /no_reciclable/);
        assert.doesNotMatch(app2, /rechazo/);
        assert.doesNotMatch(reglas, /rechazo/);
        assert.doesNotMatch(html, /rechazo/);
    });

    it('el cuestionario no deja marcas literales de markdown en el feedback', () => {
        const app3 = fs.readFileSync(path.join(raiz, 'game/app3.js'), 'utf8');
        assert.doesNotMatch(app3, /\*\*/);
        assert.doesNotMatch(app3, /innerHTML/);
        assert.match(app3, /textContent/);
    });

    it('el cuestionario limpia los listeners de Responder antes de volver a registrarlos', () => {
        const app3 = fs.readFileSync(path.join(raiz, 'game/app3.js'), 'utf8');
        assert.match(app3, /function prepararBotonEnviar/);
        assert.match(app3, /removeEventListener\('click', verificarRespuesta\)/);
        assert.match(app3, /removeEventListener\('click', cargarSiguienteOChequearFinal\)/);
        assert.match(app3, /prepararBotonEnviar\(verificarRespuesta\)/);
    });
});
