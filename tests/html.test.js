const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const paginas = [
    'game/index.html',
    'game/juego.html',
    'game/segundonivel.html',
    'game/final.html'
];

function leer(relativo) {
    return fs.readFileSync(path.join(raiz, relativo), 'utf8');
}

function extraerReferencias(html) {
    const refs = [];
    const regex = /\s(?:href|src)="([^"]+)"/g;
    let match;
    while ((match = regex.exec(html))) {
        refs.push(match[1]);
    }
    return refs;
}

function contarEtiquetas(html, etiqueta) {
    const aperturas = html.match(new RegExp(`<${etiqueta}(\\s|>)`, 'gi')) || [];
    const cierres = html.match(new RegExp(`</${etiqueta}>`, 'gi')) || [];
    return { aperturas: aperturas.length, cierres: cierres.length };
}

describe('integridad de HTML y referencias', () => {
    for (const pagina of paginas) {
        it(`${pagina} tiene estructura válida básica`, () => {
            const html = leer(pagina);
            assert.match(html, /<!DOCTYPE html>/i);
            assert.match(html, /<html lang="es">/);
            assert.match(html, /<main[\s>]/);
            assert.match(html, /<\/main>/);
            assert.match(html, /<\/body>\s*<\/html>\s*$/);
            assert.doesNotMatch(html, /<\/body>[\s\S]*<script/i);

            const divs = contarEtiquetas(html, 'div');
            assert.equal(divs.aperturas, divs.cierres, `${pagina} tiene divs desbalanceados`);
        });

        it(`${pagina} referencia archivos existentes`, () => {
            const html = leer(pagina);
            const directorio = path.dirname(path.join(raiz, pagina));
            for (const ref of extraerReferencias(html)) {
                if (ref.startsWith('http') || ref.startsWith('#') || ref.startsWith('data:')) continue;
                const destino = path.resolve(directorio, ref);
                assert.equal(fs.existsSync(destino), true, `No existe ${ref} referido desde ${pagina}`);
            }
        });
    }

    it('index.html ya no carga detalles.css como script', () => {
        const html = leer('game/index.html');
        assert.doesNotMatch(html, /<script[^>]+detalles\.css/);
        assert.match(html, /<link rel="stylesheet" href="detalles\.css">/);
    });

    it('los niveles 1 y 2 usan botones accesibles y paneles aria-live', () => {
        for (const pagina of ['game/juego.html', 'game/segundonivel.html']) {
            const html = leer(pagina);
            assert.match(html, /<button type="button" class="item"/);
            assert.match(html, /<button type="button" class="contenedor"/);
            assert.match(html, /aria-pressed="false"/);
            assert.match(html, /aria-live="polite"/);
            assert.match(html, /id="reintentar"/);
        }
    });

    it('el cuestionario usa botones y feedback accesible', () => {
        const html = leer('game/final.html');
        assert.match(html, /<button type="button" id="enviar">/);
        assert.match(html, /aria-live="polite"/);
        assert.match(html, /id="reintentar"/);
    });

    it('el tiempo inicial del nivel 2 coincide con la constante de JS', () => {
        const html = leer('game/segundonivel.html');
        const reglas = require('../game/reglas.js');
        assert.match(html, new RegExp(`id="temporizador">${reglas.TIEMPO_NIVEL_2}<`));
        const app2 = leer('game/app2.js');
        assert.match(app2, /TIEMPO_NIVEL_2/);
    });
});

describe('CSS', () => {
    const hojas = [
        'game/estilos.css',
        'game/segundo.css',
        'game/tercer.css',
        'game/detalles.css'
    ];

    it('corrige el color incompleto #EBF5 y usa diseño adaptable', () => {
        for (const hoja of hojas) {
            const css = leer(hoja);
            assert.doesNotMatch(css, /#EBF5(?!F0)/);
            assert.match(css, /#EBF5F0/);
            assert.match(css, /clamp\(/);
            assert.match(css, /@media/);
            assert.match(css, /flex-wrap:\s*wrap/);
        }
    });

    it('los ítems usan un color neutro compartido y ya no hay box-shadow sin color', () => {
        const nivel1 = leer('game/estilos.css');
        const nivel2 = leer('game/segundo.css');
        assert.match(nivel1, /\.item \{[\s\S]*background-color: #f3efe6/);
        assert.match(nivel2, /\.item \{[\s\S]*background-color: #f3efe6/);
        assert.doesNotMatch(nivel1, /box-shadow:\s*0 0 15px\s*;/);
        assert.doesNotMatch(nivel1, /\.item\[data-tipo=/);
        assert.doesNotMatch(nivel2, /\.item\[data-tipo=/);
    });
});
