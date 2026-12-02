// Simulación simplificada de un clúster de tres nodos con alta disponibilidad.
// Reglas:
//  - Mover un servicio entre nodos encendidos es una migración en caliente, sin cortes.
//  - Si un nodo se apaga de golpe, sus servicios caen y se reinician en otro nodo.
//  - Hacen falta 2 de 3 nodos para tener quórum. Sin quórum todo se detiene.
(() => {
  const MIGRACION = 900;      // milisegundos
  const RECUPERACION = 2200;
  const MAYORIA = 2;

  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const quorum = document.getElementById('quorum');
  const registro = document.getElementById('registro');

  const nodos = [...document.querySelectorAll('.nodo')].map((el, i) => ({
    i,
    el,
    nombre: `Nodo ${i + 1}`,
    disco: el.querySelector('.disco'),
    boton: el.querySelector('.boton-nodo'),
    encendido: true
  }));

  // Para añadir un servicio basta con otra línea aquí
  const servicios = [
    { nombre: 'DNS', nodo: 0 },
    { nombre: 'DHCP', nodo: 1 },
    { nombre: 'FTP', nodo: 2 }
  ].map((s) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'servicio';
    const estado = document.createElement('span');
    el.append(s.nombre, estado);
    nodos[s.nodo].disco.append(el);
    const servicio = { ...s, el, etiqueta: estado, estado: 'activo', temporizador: 0 };
    el.addEventListener('click', () => migrar(servicio));
    return servicio;
  });

  const encendidos = () => nodos.filter((n) => n.encendido);
  const hayQuorum = () => encendidos().length >= MAYORIA;
  const carga = (n) => servicios.filter((s) => s.nodo === n.i && s.estado !== 'caido').length;

  function anotar(texto) {
    const li = document.createElement('li');
    li.textContent = texto;
    registro.append(li);
    while (registro.children.length > 5) registro.firstChild.remove();
  }

  function pintar() {
    const n = encendidos().length;
    quorum.textContent = hayQuorum()
      ? `Quórum ${n} de ${nodos.length}`
      : `Sin quórum, ${n} de ${nodos.length}`;
    quorum.classList.toggle('perdido', !hayQuorum());
    nodos.forEach((nodo) => {
      nodo.el.classList.toggle('apagado', !nodo.encendido);
      nodo.el.querySelector('.nodo-estado').textContent = nodo.encendido ? 'Encendido' : 'Apagado';
      nodo.boton.hidden = false;
      nodo.boton.textContent = nodo.encendido ? 'Apagar' : 'Encender';
      nodo.boton.setAttribute('aria-label', `${nodo.boton.textContent} ${nodo.nombre}`);
    });
    const texto = { activo: 'activo', migrando: 'migrando', caido: 'caído' };
    servicios.forEach((s) => {
      s.el.dataset.estado = s.estado;
      s.etiqueta.textContent = texto[s.estado];
      s.el.setAttribute('aria-label', s.estado === 'activo'
        ? `${s.nombre}, activo en ${nodos[s.nodo].nombre}. Mover a otro nodo`
        : `${s.nombre}, ${texto[s.estado]} en ${nodos[s.nodo].nombre}`);
      s.el.setAttribute('aria-disabled', String(s.estado !== 'activo'));
    });
  }

  // Cambia el servicio de nodo y anima el viaje desde su sitio anterior
  function mover(servicio, destino) {
    const teniaFoco = document.activeElement === servicio.el;
    const antes = servicio.el.getBoundingClientRect();
    servicio.nodo = destino.i;
    destino.disco.append(servicio.el);
    if (teniaFoco) servicio.el.focus({ preventScroll: true });
    if (sinMovimiento.matches) return;
    const despues = servicio.el.getBoundingClientRect();
    servicio.el.animate([
      { transform: `translate(${antes.left - despues.left}px, ${antes.top - despues.top}px)` },
      { transform: 'none' }
    ], { duration: 500, easing: 'ease-in-out' });
  }

  function migrar(servicio) {
    if (servicio.estado !== 'activo') return;
    if (!hayQuorum()) return;
    // El siguiente nodo encendido, en orden
    const destino = [1, 2]
      .map((salto) => nodos[(servicio.nodo + salto) % nodos.length])
      .find((n) => n.encendido);
    if (!destino) return;

    servicio.estado = 'migrando';
    anotar(`${servicio.nombre}: migrando a ${destino.nombre}`);
    pintar();
    servicio.temporizador = setTimeout(() => {
      servicio.estado = 'activo';
      if (destino.encendido) {
        mover(servicio, destino);
        anotar(`${servicio.nombre}: en ${destino.nombre}, sin cortes`);
      } else {
        anotar(`${servicio.nombre}: migración cancelada, sigue en ${nodos[servicio.nodo].nombre}`);
      }
      pintar();
    }, MIGRACION);
  }

  function tumbar(servicio) {
    clearTimeout(servicio.temporizador);
    servicio.estado = 'caido';
  }

  // Programa el reinicio de los servicios caídos, siempre que haya quórum
  function recuperar() {
    servicios.filter((s) => s.estado === 'caido').forEach((s, orden) => {
      clearTimeout(s.temporizador);
      s.temporizador = setTimeout(() => {
        if (!hayQuorum()) return;
        const actual = nodos[s.nodo];
        // Si su nodo sigue encendido arranca ahí. Si no, en el que tenga menos carga
        const destino = actual.encendido
          ? actual
          : encendidos().sort((a, b) => carga(a) - carga(b))[0];
        if (destino !== actual) mover(s, destino);
        s.estado = 'activo';
        anotar(`${s.nombre}: reiniciado en ${destino.nombre}`);
        pintar();
      }, RECUPERACION + orden * 350);
    });
  }

  function cambiarNodo(nodo) {
    const habiaQuorum = hayQuorum();
    nodo.encendido = !nodo.encendido;

    if (nodo.encendido) {
      anotar(`${nodo.nombre}: encendido`);
      if (!habiaQuorum && hayQuorum()) anotar('Quórum recuperado');
    } else {
      const afectados = servicios.filter((s) => s.nodo === nodo.i && s.estado !== 'caido');
      afectados.forEach(tumbar);
      anotar(afectados.length
        ? `${nodo.nombre}: apagado. Cae ${afectados.map((s) => s.nombre).join(', ')}`
        : `${nodo.nombre}: apagado`);
      if (habiaQuorum && !hayQuorum()) {
        servicios.forEach(tumbar);
        anotar('Sin mayoría de nodos. Todos los servicios se detienen');
      }
    }
    pintar();
    if (hayQuorum()) recuperar();
  }

  nodos.forEach((nodo) => nodo.boton.addEventListener('click', () => cambiarNodo(nodo)));
  anotar('Clúster en marcha: tres nodos y tres servicios');
  pintar();
})();
