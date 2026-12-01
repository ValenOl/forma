# Forma

Recorridos virtuales 360° para proyectos inmobiliarios: el comprador recorre la casa o el edificio, piso por piso y ambiente por ambiente, antes de que exista. Hecho como demo para un estudio de arquitectura, con renders reales del proyecto de LT-Desarrollos.

**Demo:** [forma-landing-theta.vercel.app](https://forma-landing-theta.vercel.app) · Tour 360° directo: [forma-tour.vercel.app](https://forma-tour.vercel.app)

![Landing del proyecto](docs/img/landing.jpg)

![Tour virtual 360°](docs/img/tour-360.jpg)

## Qué tiene

**Landing del proyecto** (`apps/landing`)
- Portada a pantalla completa con la fachada y accesos al exterior y al tour.
- Vista exterior con un punto interactivo sobre la puerta que lleva al tour o a la planta.
- Planta interactiva: cada ambiente se resalta al pasar el mouse y abre una ficha con su foto.
- Grilla de unidades con fotos, estado y características, y la ubicación en Google Maps.
- Transiciones con fundido entre pantallas, que también funcionan al volver con el botón "atrás" del navegador.

**Tour virtual 360°** (`apps/tour`)
- Panorámicas equirectangulares servidas en tiles, para que cargue rápido aunque las imágenes sean enormes.
- Navegación entre ambientes con puntos de paso y menú de ambientes.
- Cada paso tiene dos ángulos independientes: dónde se dibuja el punto y hacia dónde mira la cámara al llegar.
- Una herramienta de calibración interna (`/calibrate`) para ubicar cada punto haciendo clic sobre la panorámica.

## Detalles técnicos

- **Imágenes livianas.** Los renders llegaron como PNG de 14 a 24 MB. Convertidos a WebP con Sharp quedaron entre 85% y 94% más chicos, sin pérdida visible, lo que mejoró el LCP.
- **Puntos calibrados al píxel.** Los puntos sobre la fachada y la planta guardan coordenadas sobre la imagen original y se reposicionan según cómo se recorta la imagen en cada pantalla.

## Stack

| Parte | Tecnología |
|---|---|
| Landing | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Tour 360° | React, Vite, Photo Sphere Viewer (adaptador de tiles equirectangulares y plugin de tour virtual), Sharp, oxlint |
| Monorepo y deploy | pnpm workspaces, Vercel |

## Correr localmente

```bash
pnpm install
pnpm dev:landing    # landing en http://localhost:3000
pnpm dev:tour       # tour 360°
```

## Autor

Valentín Olivero · [GitHub](https://github.com/ValenOl)
