// Los tres puntos recorren despacio la misma curva, separados un tercio de periodo.
// La curva ya está calculada con tiempos iguales, así que se respeta la velocidad real.
(() => {
  const DURACION = 45000; // milisegundos por vuelta
  const curva = document.getElementById('curva').points;
  const cuerpos = [...document.querySelectorAll('.cuerpo')];
  const boton = document.getElementById('pausa');
  const n = curva.numberOfItems;
  let pausado = false, visible = true, activo = false, fase = 0, anterior = 0;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function fotograma(ahora) {
    if (pausado || !visible) { activo = false; return; }
    fase = (fase + Math.max(0, Math.min(50, ahora - anterior)) / DURACION) % 1;
    anterior = ahora;
    cuerpos.forEach((c, i) => {
      const p = ((fase + i / 3) % 1) * n, k = Math.floor(p) % n, r = p - Math.floor(p);
      const a = curva.getItem(k), b = curva.getItem((k + 1) % n);
      c.setAttribute('cx', a.x + (b.x - a.x) * r);
      c.setAttribute('cy', a.y + (b.y - a.y) * r);
    });
    requestAnimationFrame(fotograma);
  }
  function arrancar() {
    if (activo || pausado || !visible) return;
    activo = true;
    anterior = performance.now();
    requestAnimationFrame(fotograma);
  }
  boton.hidden = false;
  boton.addEventListener('click', () => {
    pausado = !pausado;
    boton.textContent = pausado ? 'Reanudar órbita' : 'Pausar órbita';
    arrancar();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; arrancar(); })
    .observe(document.querySelector('.orbita'));
})();
