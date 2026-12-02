# Portfolio de Iván Arévalo Aznar

Web personal publicada con GitHub Pages: https://ialmacen.github.io/CV-Tecnico/

Soy estudiante de 2.º de ASIR en el CIPFP Mislata (Valencia). Busco prácticas de FCT desde marzo de 2027, en remoto o en Valencia.

## Contenido de la web

- **VAPOR:** el Proyecto Intermodular, una infraestructura en AWS desplegada en equipo.
- **Clúster:** una demo interactiva de un clúster Proxmox con alta disponibilidad.
- **Prácticas de ASIR:** retos, qué hice y tecnologías usadas.
- **De los sistemas a la física:** mi objetivo académico.
- **Perfil y contacto:** formación, idiomas, competencias y el CV en PDF.

## Estructura

| Ruta | Para qué sirve |
|---|---|
| `index.html` | Contenido de la página |
| `style.css` | Estilos |
| `js/cluster.js` | Simulación del clúster |
| `js/orbita.js` | Animación de la portada |
| `assets/` | Fuentes, icono e imagen para redes sociales |
| `CV_Iván_Arévalo_Aznar.pdf` | Currículum |

La web es HTML, CSS y JavaScript sin dependencias ni paso de compilación.

## Verla en local

```bash
python3 -m http.server 8000
```

Después, abre http://localhost:8000 en el navegador.

## Cómo trabajo en este repositorio

Uso el mismo flujo que aprendí en el Proyecto Intermodular:

```
issue → rama feature/* → commits → PR hacia dev → revisión → squash → borrar la rama
```

| Rama | Para qué sirve |
|---|---|
| `main` | Versión publicada en GitHub Pages, marcada con un tag (`1.0`, `1.1`...) |
| `dev` | Cambios terminados y revisados |
| `feature/*` | Una sección o una mejora nueva |
| `fix/*` | La corrección de un error |

- No subo commits directamente a `main` ni a `dev`.
- Los commits están en castellano, con los prefijos `feat:`, `fix:` y `docs:`, y cada uno contiene un solo cambio.
- Las PR se integran en `dev` con **Squash and merge**. Cuando `dev` está lista, la paso a `main` con otra PR y marco la versión con un tag.
- No se suben datos personales como el teléfono, ni contraseñas o claves.

## Contacto

- Correo: [ivanarevalo12343@gmail.com](mailto:ivanarevalo12343@gmail.com)
- [LinkedIn](https://www.linkedin.com/in/iv%C3%A1n-ar%C3%A9valo-aznar-ab4634339/)
- [GitHub](https://github.com/IAlmacen)
