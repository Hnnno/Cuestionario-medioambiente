(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.TrashStageAlmacenamiento = factory();
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const CLAVES = {
        nivel1: 'trashStage.nivel1',
        nivel2: 'trashStage.nivel2',
        nivel3: 'trashStage.nivel3'
    };

    function obtenerStorage(storage) {
        if (storage) return storage;
        try {
            return typeof localStorage !== 'undefined' ? localStorage : null;
        } catch (error) {
            return null;
        }
    }

    function almacenamientoDisponible(storage) {
        const s = obtenerStorage(storage);
        if (!s) return false;
        try {
            const clave = '__trash_stage_probe__';
            s.setItem(clave, '1');
            s.removeItem(clave);
            return true;
        } catch (error) {
            return false;
        }
    }

    function leerRegistro(nivel, storage) {
        const s = obtenerStorage(storage);
        const clave = CLAVES[nivel];
        if (!s || !clave) return null;
        try {
            const raw = s.getItem(clave);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (!data || typeof data !== 'object') return null;
            return data;
        } catch (error) {
            return null;
        }
    }

    function leerPuntaje(nivel, storage) {
        const data = leerRegistro(nivel, storage);
        if (!data) return null;
        if (typeof data.mejor === 'number') return data.mejor;
        if (typeof data.ultimo === 'number') return data.ultimo;
        return null;
    }

    function guardarPuntaje(nivel, puntaje, storage) {
        const s = obtenerStorage(storage);
        const clave = CLAVES[nivel];
        if (!s || !clave || typeof puntaje !== 'number' || Number.isNaN(puntaje)) {
            return false;
        }
        try {
            const previo = leerRegistro(nivel, s);
            const mejorPrevio = previo && typeof previo.mejor === 'number' ? previo.mejor : null;
            const mejor = mejorPrevio == null ? puntaje : Math.max(mejorPrevio, puntaje);
            s.setItem(clave, JSON.stringify({ ultimo: puntaje, mejor }));
            return true;
        } catch (error) {
            return false;
        }
    }

    function leerResumen(storage) {
        return {
            nivel1: leerPuntaje('nivel1', storage),
            nivel2: leerPuntaje('nivel2', storage),
            nivel3: leerPuntaje('nivel3', storage)
        };
    }

    return {
        CLAVES,
        almacenamientoDisponible,
        leerPuntaje,
        guardarPuntaje,
        leerResumen
    };
});
