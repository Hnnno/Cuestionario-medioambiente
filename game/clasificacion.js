(function (root) {
    function iniciarNivelClasificacion(opciones) {
        const reglas = root.TrashStageReglas;
        const almacenamiento = root.TrashStageAlmacenamiento;
        const basuraContainer = document.getElementById('basura-container');
        const contenedoresContainer = document.getElementById('contenedores-container');
        const puntuacionElemento = document.getElementById('puntuacion');
        const temporizadorElemento = document.getElementById('temporizador');
        const tituloElemento = document.querySelector('h1');
        const mensajeElemento = document.getElementById('mensaje-estado');
        const estadoContaminacionElemento = document.getElementById('estado-contaminacion');
        const erroresElemento = document.getElementById('errores');
        const reintentarBoton = document.getElementById('reintentar');
        const tiempoInicial = opciones.tiempoInicial;
        const tituloOriginal = tituloElemento ? tituloElemento.textContent : '';

        const itemsIniciales = Array.from(basuraContainer.querySelectorAll('.item')).map((item) => ({
            tipo: item.dataset.tipo,
            texto: item.textContent.trim()
        }));

        let puntuacion = 0;
        let errores = 0;
        let tiempoRestante = tiempoInicial;
        let temporizadorIntervalo = null;
        let juegoActivo = true;
        let itemSeleccionado = null;
        let elementoArrastrado = null;
        let reinicioPendiente = null;
        let contenedoresContaminados = crearEstadoContenedores();

        function crearEstadoContenedores() {
            const estado = {};
            contenedoresContainer.querySelectorAll('.contenedor').forEach((contenedor) => {
                estado[contenedor.dataset.acepta] = false;
            });
            return estado;
        }

        function mostrarMensaje(texto) {
            if (mensajeElemento) {
                mensajeElemento.textContent = texto;
            }
        }

        function actualizarMarcadores() {
            if (puntuacionElemento) puntuacionElemento.textContent = String(puntuacion);
            if (temporizadorElemento) temporizadorElemento.textContent = String(tiempoRestante);
            if (erroresElemento) {
                erroresElemento.textContent = `${errores} de ${reglas.MAX_ERRORES_NIVEL_2}`;
            }
            actualizarEstadoContaminacion();
        }

        function actualizarEstadoContaminacion() {
            if (!estadoContaminacionElemento) return;
            const total = Object.values(contenedoresContaminados).filter(Boolean).length;
            if (total === 1) {
                estadoContaminacionElemento.textContent = '1 contenedor contaminado';
                estadoContaminacionElemento.classList.add('contaminado');
            } else if (total > 1) {
                estadoContaminacionElemento.textContent = `${total} contenedores contaminados`;
                estadoContaminacionElemento.classList.add('contaminado');
            } else {
                estadoContaminacionElemento.textContent = 'Limpio';
                estadoContaminacionElemento.classList.remove('contaminado');
            }
        }

        function limpiarSeleccion() {
            basuraContainer.querySelectorAll('.item').forEach((item) => {
                item.classList.remove('seleccionado');
                item.setAttribute('aria-pressed', 'false');
            });
            itemSeleccionado = null;
        }

        function seleccionarItem(item) {
            if (!juegoActivo || !item) return;
            limpiarSeleccion();
            itemSeleccionado = item;
            item.classList.add('seleccionado');
            item.setAttribute('aria-pressed', 'true');
            mostrarMensaje(`Seleccionaste: ${item.textContent.trim()}. Ahora elegí el contenedor destino.`);
        }

        function crearBotonItem(datos) {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'item';
            boton.dataset.tipo = datos.tipo;
            boton.draggable = true;
            boton.setAttribute('aria-pressed', 'false');
            boton.textContent = datos.texto;
            return boton;
        }

        function restaurarItems() {
            basuraContainer.innerHTML = '';
            itemsIniciales.forEach((datos) => {
                basuraContainer.appendChild(crearBotonItem(datos));
            });
        }

        function restaurarContenedores() {
            contenedoresContaminados = crearEstadoContenedores();
            contenedoresContainer.querySelectorAll('.contenedor').forEach((contenedor) => {
                contenedor.classList.remove('contaminado', 'drag-over');
                contenedor.disabled = false;
            });
        }

        function detenerTemporizador() {
            if (temporizadorIntervalo) {
                clearInterval(temporizadorIntervalo);
                temporizadorIntervalo = null;
            }
        }

        function iniciarTemporizador() {
            detenerTemporizador();
            if (temporizadorElemento) {
                temporizadorElemento.textContent = String(tiempoRestante);
            }
            temporizadorIntervalo = setInterval(() => {
                tiempoRestante -= 1;
                if (temporizadorElemento) {
                    temporizadorElemento.textContent = String(tiempoRestante);
                }
                if (tiempoRestante <= 0) {
                    finalizarJuego('Se acabó el tiempo.');
                }
            }, 1000);
        }

        function habilitarInteraccion(activa) {
            basuraContainer.querySelectorAll('.item').forEach((item) => {
                item.disabled = !activa;
                item.draggable = activa;
            });
            contenedoresContainer.querySelectorAll('.contenedor').forEach((contenedor) => {
                contenedor.disabled = !activa;
            });
        }

        function guardarProgreso() {
            if (almacenamiento) {
                almacenamiento.guardarPuntaje(opciones.nivel, puntuacion);
            }
        }

        function finalizarJuego(mensaje) {
            if (!juegoActivo) return;
            juegoActivo = false;
            detenerTemporizador();
            limpiarSeleccion();
            habilitarInteraccion(false);
            document.body.classList.add('juego-terminado');
            if (tituloElemento) {
                tituloElemento.textContent = `${mensaje} Puntuación final: ${puntuacion}`;
            }
            mostrarMensaje(`${mensaje} Puntuación final: ${puntuacion}. Podés reintentar el nivel.`);
            guardarProgreso();
        }

        function reiniciarNivel(mensaje) {
            if (reinicioPendiente) {
                clearTimeout(reinicioPendiente);
                reinicioPendiente = null;
            }
            detenerTemporizador();
            puntuacion = 0;
            errores = 0;
            tiempoRestante = tiempoInicial;
            juegoActivo = true;
            elementoArrastrado = null;
            document.body.classList.remove('juego-terminado');
            if (tituloElemento) {
                tituloElemento.textContent = tituloOriginal;
            }
            restaurarItems();
            restaurarContenedores();
            limpiarSeleccion();
            habilitarInteraccion(true);
            actualizarMarcadores();
            iniciarTemporizador();
            mostrarMensaje(mensaje || 'Nivel reiniciado. Seleccioná un residuo y después el contenedor.');
        }

        function programarReinicioPorErrores() {
            juegoActivo = false;
            detenerTemporizador();
            habilitarInteraccion(false);
            mostrarMensaje(`Llegaste a ${reglas.MAX_ERRORES_NIVEL_2} errores. El nivel se reiniciará automáticamente.`);
            if (tituloElemento) {
                tituloElemento.textContent = `Tres errores. El nivel se reinicia.`;
            }
            reinicioPendiente = setTimeout(() => {
                reinicioPendiente = null;
                reiniciarNivel('El nivel se reinició después de 3 errores. Ítems, puntaje, tiempo y contenedores volvieron al inicio.');
            }, 1600);
        }

        function intentarDeposito(item, contenedor) {
            if (!juegoActivo || !item || !contenedor) return;

            const contexto = {
                tipoItem: item.dataset.tipo,
                tipoContenedor: contenedor.dataset.acepta,
                contenedorContaminado: Boolean(contenedoresContaminados[contenedor.dataset.acepta]),
                tiempoRestante,
                tiempoInicial,
                puntuacion,
                errores
            };
            const resultado = opciones.evaluar(contexto);

            puntuacion = resultado.puntuacion;
            if (typeof resultado.errores === 'number') {
                errores = resultado.errores;
            }
            if (resultado.contaminar) {
                contenedoresContaminados[contenedor.dataset.acepta] = true;
                contenedor.classList.add('contaminado');
            }
            if (resultado.retirarItem) {
                item.remove();
            }

            actualizarMarcadores();
            guardarProgreso();
            mostrarMensaje(resultado.mensaje);
            limpiarSeleccion();

            if (resultado.reiniciar) {
                programarReinicioPorErrores();
                return;
            }

            if (basuraContainer.querySelectorAll('.item').length === 0) {
                finalizarJuego('Toda la basura fue reciclada.');
            }
        }

        basuraContainer.addEventListener('click', (evento) => {
            const item = evento.target.closest('.item');
            if (!item || !basuraContainer.contains(item)) return;
            if (itemSeleccionado === item) {
                limpiarSeleccion();
                mostrarMensaje('Selección cancelada.');
                return;
            }
            seleccionarItem(item);
        });

        contenedoresContainer.addEventListener('click', (evento) => {
            const contenedor = evento.target.closest('.contenedor');
            if (!contenedor || !contenedoresContainer.contains(contenedor)) return;
            if (!itemSeleccionado) {
                mostrarMensaje('Primero seleccioná un residuo y después el contenedor.');
                return;
            }
            intentarDeposito(itemSeleccionado, contenedor);
        });

        basuraContainer.addEventListener('dragstart', (evento) => {
            const item = evento.target.closest('.item');
            if (!juegoActivo || !item) {
                evento.preventDefault();
                return;
            }
            elementoArrastrado = item;
            seleccionarItem(item);
            evento.dataTransfer.setData('text/plain', item.dataset.tipo);
            evento.dataTransfer.effectAllowed = 'move';
            setTimeout(() => item.classList.add('dragging'), 0);
        });

        basuraContainer.addEventListener('dragend', (evento) => {
            const item = evento.target.closest('.item');
            if (item) item.classList.remove('dragging');
            elementoArrastrado = null;
        });

        contenedoresContainer.addEventListener('dragover', (evento) => {
            if (!juegoActivo) return;
            const contenedor = evento.target.closest('.contenedor');
            if (!contenedor) return;
            evento.preventDefault();
            contenedor.classList.add('drag-over');
        });

        contenedoresContainer.addEventListener('dragleave', (evento) => {
            const contenedor = evento.target.closest('.contenedor');
            if (contenedor) contenedor.classList.remove('drag-over');
        });

        contenedoresContainer.addEventListener('drop', (evento) => {
            if (!juegoActivo) return;
            const contenedor = evento.target.closest('.contenedor');
            if (!contenedor) return;
            evento.preventDefault();
            contenedor.classList.remove('drag-over');
            const item = elementoArrastrado || itemSeleccionado;
            if (item) {
                intentarDeposito(item, contenedor);
            }
        });

        if (reintentarBoton) {
            reintentarBoton.addEventListener('click', () => {
                reiniciarNivel('Nivel reiniciado. Seleccioná un residuo y después el contenedor.');
            });
        }

        contenedoresContainer.querySelectorAll('.contenedor').forEach((contenedor) => {
            contenedor.setAttribute('type', 'button');
        });

        actualizarMarcadores();
        iniciarTemporizador();
        mostrarMensaje('Seleccioná un residuo con clic, toque o teclado y después elegí el contenedor.');
    }

    root.TrashStageClasificacion = {
        iniciarNivelClasificacion
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
