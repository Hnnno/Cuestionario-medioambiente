# Trash Stage

Un juego educativo de navegador enfocado en la gestión de residuos y la concientización ambiental, enmarcado en la problemática de contaminación urbana de la ciudad de Merlo, Buenos Aires.

---

## Descripción

Trash Stage es un juego de varios niveles diseñado para enseñar cómo clasificar y reciclar distintos tipos de residuos. Combina clasificación de residuos con un cuestionario final reflexivo. El progreso de los niveles anteriores se conserva aunque el cuestionario tenga errores.

---

## Jugabilidad

El juego consta de **3 niveles**, cada uno con una mecánica distinta.

En los niveles 1 y 2 se puede:
- Arrastrar cada residuo con el mouse.
- Seleccionar un residuo con clic, toque o teclado (Tab y Enter o Espacio) y después elegir el contenedor.
- Reiniciar el nivel con el botón **Reintentar**, sin recargar la página.

Los puntajes se guardan en `localStorage` cuando el navegador lo permite.

### Nivel 1 — Clasificar residuos
- Llevá cada residuo a su contenedor correcto (vidrio, plástico, papel u orgánico).
- Hay un temporizador de 60 segundos: el nivel termina si se acaba el tiempo.
- Los errores restan puntos, pero no terminan el nivel.
- Se suman puntos por cada clasificación correcta.

### Nivel 2 — Clasificar residuos (modo difícil)
- Misma mecánica de selección y arrastre que el nivel 1.
- El tiempo inicial es de 70 segundos, definido en JavaScript y mostrado en pantalla.
- Los residuos no reciclables van al contenedor `no_reciclable`.
- Un error de clasificación suma un fallo. Al **tercer error** se muestra un aviso y el nivel se reinicia automáticamente: vuelven los ítems, el puntaje, el tiempo y el estado de los contenedores.
- Si un contenedor reciclable queda contaminado, un residuo correcto no se deposita ahí: el ítem se conserva y se avisa en pantalla.
- También está disponible el botón **Reintentar**.

### Nivel 3 — Cuestionario
- Un cuestionario de opción múltiple sobre reciclaje, con 3 preguntas.
- No hay condición de derrota.
- Al terminar se muestra el puntaje final ("X de 3") y el resumen de los niveles anteriores si está guardado.

---

## Estructura del proyecto

```
Cuestionario-medioambiente/
├── README.md
├── README.txt
├── package.json
├── tests/
├── .github/workflows/ci.yml
├── imagenes/
│   └── banana.gif
└── game/
    ├── index.html          # Menú principal / punto de entrada
    ├── juego.html          # Nivel 1
    ├── segundonivel.html   # Nivel 2
    ├── final.html          # Nivel 3 (cuestionario)
    ├── reglas.js           # Reglas puras de puntuación, contaminación y quiz
    ├── almacenamiento.js   # Guardado seguro en localStorage
    ├── clasificacion.js    # Interacción de los niveles 1 y 2
    ├── app.js              # Arranque del nivel 1
    ├── app2.js             # Arranque del nivel 2
    ├── app3.js             # Lógica del nivel 3
    ├── estilos.css         # Estilos del nivel 1
    ├── segundo.css         # Estilos del nivel 2
    ├── tercer.css          # Estilos del nivel 3
    └── detalles.css        # Estilos del índice
```

---

## Cómo ejecutar

No requiere instalación ni compilación para jugar. Abrí `game/index.html` en un navegador moderno.

```
game/index.html
```

Navegadores recomendados: Chrome, Firefox, Edge (versiones recientes).

Para correr los tests:

```bash
npm test
```

---

## Contexto y motivación

Este proyecto se desarrolló con una preocupación ambiental local como eje central. La ciudad de Merlo enfrenta un grave problema de contaminación causado por el manejo inadecuado de residuos. Los sitios de acumulación ilegal de basura, conocidos como "Ecopuntos", generan humo tóxico por quemas clandestinas que afectan la salud respiratoria de los vecinos.

El objetivo de este juego es concientizar sobre el reciclaje correcto como un paso concreto y accesible hacia una comunidad más limpia y saludable.

---

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript (ES6+)
- Node.js (`node:test`) para las pruebas automatizadas

---

## Nota de privacidad

Este repositorio fue modificado para proteger la privacidad de sus autores. Se eliminaron referencias personales del código fuente y los archivos del proyecto.

---

## Licencia

Este proyecto fue creado con fines educativos. Podés usarlo o adaptarlo libremente para iniciativas de concientización ambiental sin fines de lucro.
