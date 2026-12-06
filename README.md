<div align="center">

# Silvestre Hernández — Portafolio

**Desarrollador Fullstack · Monterrey, MX**

[![Ver sitio](https://img.shields.io/badge/Ver%20sitio-silver442.github.io-0A36B4?style=for-the-badge&logo=githubpages&logoColor=white)](https://silver442.github.io/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Silvestre%20Hernández-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/silvestre-hernandez-822240244/)

![Vista previa del portafolio](Img/readme-preview.webp)

</div>

## Sobre el proyecto

Mi portafolio personal con estética *Futuristic Tech / Terminal HUD*: proyectos filtrables, experiencia, certificados y un formulario de contacto. Está hecho **sin frameworks ni build tools** —HTML, CSS y JavaScript vanilla— para mantenerlo ligero, rápido y fácil de mantener.

## Características

- **Bilingüe (ES / EN)** con cambio instantáneo y preferencia guardada en `localStorage`.
- **Responsivo**, diseñado primero para móvil.
- **Accesible**: navegación por teclado, menú y modal con atributos ARIA, enlace para saltar al contenido y respeto de `prefers-reduced-motion`.
- **Optimizado**: imágenes WebP con dimensiones explícitas y carga diferida, íconos SVG inline reutilizados con `<use>`.
- **SEO**: metadatos Open Graph, URL canónica y datos estructurados `Person` (JSON-LD).
- **Páginas independientes** (`/about/`, `/experience/`, `/projects/`, `/contact/`) que comparten navbar, footer y sprite de íconos.
- **Animaciones** que respetan `prefers-reduced-motion`: entrada escalonada con `IntersectionObserver`, barra de progreso de lectura con scroll-driven animations y cambio de idioma con View Transitions.
- **Correo protegido**: la dirección no aparece en texto plano en el HTML, para evitar que la recolecten bots de spam.
- **Formulario de contacto** con [Formspree](https://formspree.io/) y campo trampa contra spam.

**Lighthouse (móvil y escritorio):** Accesibilidad 100 · Buenas prácticas 100 · SEO 100.

## Tecnologías

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?style=flat-square&logo=githubpages&logoColor=white)

## Estructura

```
├── index.html          # Inicio (hero)
├── about/index.html    # /about/ — Sobre mí y certificados
├── experience/index.html # /experience/ — Experiencia laboral
├── projects/index.html # /projects/ — Proyectos con filtros
├── contact/index.html  # /contact/ — Formulario de contacto
├── 404.html            # Página de error de GitHub Pages
├── css/
│   ├── tokens.css      # Variables de diseño: colores, tipografías, biseles
│   ├── base.css        # Reset, fondo con cuadrícula, animaciones base
│   ├── hud.css         # Componentes HUD reutilizables (tarjetas biseladas, botones, etiquetas)
│   └── sections.css    # Navbar, secciones, footer y modal (cada uno con su responsive)
├── js/
│   ├── translations.js # Textos en español e inglés
│   └── main.js         # Menú, idioma, carrusel, filtros, modal, formulario y animaciones
├── Img/                # Imágenes (WebP); icons.svg es el sprite de íconos compartido
└── docs/               # CV en PDF (ES / EN)
```

## Ejecutar en local

No requiere instalación, pero las rutas son absolutas (`/css/...`, `/about/`), así que sirve la carpeta con un servidor estático en lugar de abrir el archivo directamente:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Contacto

- Formulario de contacto en [silver442.github.io](https://silver442.github.io/contact/)
- LinkedIn: [Silvestre Hernández](https://www.linkedin.com/in/silvestre-hernandez-822240244/)
- GitHub: [@silver442](https://github.com/silver442)
