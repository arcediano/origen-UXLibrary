# @arcediano/ux-library

## 0.32.1

### Patch Changes

- `Dialog`: el botón de cerrar («×») de `DialogContent` quedaba TAPADO por `DialogHeader` (y por `DialogFooter`) en cualquier diálogo con cabecera. El botón es `absolute` sin capa y `DialogHeader` es `sticky z-10` con fondo opaco, así que se pintaba por encima y el diálogo se quedaba sin «×» visible (en móvil, sin ninguna forma de cerrar salvo botones sueltos del cuerpo). Detectado por el humano en `origen-dashboard` (2026-12-06) y trasladado a todos los diálogos de `origen-dashboard` y `origen-web` con un componente local (`DialogHeaderWithClose`), que ahora ya no es necesario.
  - El botón de cerrar pasa a `z-20`: queda por encima de la cabecera y del pie fijos.
  - `DialogContent` marca el panel con `data-close-button` cuando hay botón de cerrar y `DialogHeader` deja `pr-14` (44 px del botón + 12 px de margen) en ese caso, para que un título largo no quede debajo. Con `showCloseButton={false}` no hay marca y la cabecera no cambia.
  - Sin cambios de API. Quien ya pasa `showCloseButton={false}` y pone su propio botón en la cabecera no nota nada.

## 0.32.0

### Minor Changes

- `Pagination` rediseñada (petición del humano, 2026-11-30: "mejorar el elemento de paginación, esto debería ser un elemento de la librería UX"; primer uso en el catálogo de `origen-web`, que tenía su propia versión local con todos los números en fila y se desbordaba en móvil).

  - **Móvil (< 640 px)**: `‹  Página X de Y  ›` con botones táctiles de 44 px (los números no caben en 360–390 px).
  - **Escritorio**: `‹ Anterior  1 … 5 [6] 7 … 12  Siguiente ›`, con la página actual resaltada y `aria-current="page"`; la barra mantiene siempre 7 huecos para que no «baile» al cambiar de página.
  - **Props nuevas, opcionales y retrocompatibles**: `totalItems` + `pageSize` (+ `itemLabel`) muestran el resumen «Mostrando 25–48 de 125 productos»; `siblingCount` (por defecto 1).
  - `ariaLabel` para nombrar la navegación cuando hay varias en pantalla («Paginación del catálogo»).
  - Con una sola página (o ninguna) ya no pinta nada.
  - Exporta `getPageItems(current, total, siblingCount)` (con tests) para quien necesite la misma lógica.
  - Textos con tilde («Paginación», «Página anterior/siguiente», «Ir a la página N»). `showPageInfo` ya no pinta el cuadro «1 / 3»: en móvil siempre se ve «Página X de Y» y, con `totalItems`/`pageSize`, el resumen.
  - Los consumidores actuales (`OrdersList`, `InvoicesList`, `ProducersDirectoryShell` en `origen-web`) mejoran sin tocar su código.

## 0.31.4

### Patch Changes

- `StatCard` y `StatHighlightCard`: el icono ya no lleva degradado, sino un color sólido de la variante (petición del humano, 2026-11-17: "el icono de los stats no puede tener degradado"). Sin cambios de API; solo cambia el fondo del contenedor del icono (el icono sigue en blanco).

## 0.31.2

### Patch Changes

- `Select`: un `SelectItem` con contenido mixto (icono/imagen + nombre, no solo un string suelto -- p. ej. una categoría con miniatura) ahora registra correctamente su etiqueta de texto. Antes, `SelectValue` mostraba el `value` en crudo (p. ej. un slug) en vez del nombre, y en un `Select` `searchable` el buscador no filtraba esos ítems (siempre quedaban visibles, escribiera lo que escribiera el usuario). `getLabel()`/el filtro de búsqueda ahora recorren `children` recursivamente para extraer el texto, en vez de exigir que `children` sea un string literal. Sin cambios para los `SelectItem` que ya usaban solo texto.

## 0.31.1

### Patch Changes

- `Alert`: con `trailing` (botón/acción) y texto largo, en móvil el contenido se comprimía en una columna estrecha junto al botón en vez de apilarse (reportado por el humano, 2026-11-05, ej. el aviso "Tu correo electrónico aún no está verificado" en `origen-web`). El icono+texto y el bloque de acciones (`trailing` + botón de cerrar si es `dismissible`) ahora se apilan en columna por debajo de `sm`, y vuelven a la fila original en pantallas más anchas. Sin cambios de API ni de aspecto cuando no hay `trailing`.

## 0.31.0

### Minor Changes

- Se retira la tipografía serif (Fraunces) de la identidad de marca (petición del humano, 2026-11-05): se percibía como cursiva/poco legible en títulos grandes. `typography.fontSerif` y el token CSS `--font-serif` pasan a ser idénticos a `typography.fontSans`/`--font-sans` (Plus Jakarta Sans) en vez de cargar una familia tipográfica aparte.

  Las clases `font-serif` ya existentes en componentes consumidores (p. ej. `ProducerCard`, `ReviewCard`, `ProducerInfoSidebar`) no necesitan cambios — resuelven el nuevo valor automáticamente al actualizar esta dependencia.

## 0.30.0

### Minor Changes

- bf09932: `QuantitySelector`: dos props nuevas, opcionales y retrocompatibles.

  - `itemLabel`: nombre del artículo; los botones se anuncian como «Reducir/Aumentar cantidad de {itemLabel}»
    (necesario con varios selectores en pantalla, p. ej. un carrito).
  - `size`: `"md"` (por defecto, 44 px) o `"sm"` (36 px) para filas densas en escritorio.
    Añadidos tests y stories (antes no tenía).

  `Progress`: nueva prop `valueText` para que los lectores de pantalla lean un valor con sentido
  («12,50 € de 40,00 €») en lugar del porcentaje. Las variantes `sprout`, `fruit`, `warning` y el modo
  `char-count` dejan de usar colores de la paleta de Tailwind (`amber-*`, `green-*`, `orange-*`, `white`)
  y pasan a los tokens `feedback-*` / `origen-*` / `primary-foreground`.

  Correcciones de tokens: `Breadcrumb`, `NutritionDonut`, `ReviewCard`, `ProducerInfoSidebar` y
  `ProductMobileHeader` usaban la clase `text-text-primary`, que no existe en ningún tema (no tenía efecto);
  ahora usan `text-foreground`. `--background-image-gradient-crema` deja de llevar `#ffffff` fijo.

## 0.28.0

### Minor Changes

- `Button`: nueva variante `heroOutline` (CTA secundario translúcido para fondos
  oscuros/imágenes, `border-white/50 bg-white/10`) y corrección de accesibilidad
  del anillo de foco — antes **todas** las variantes usaban
  `focus-visible:ring-origen-pino` (verde oscuro), que sobre `hero`/`heroOutline`
  (fondos oscuros) apenas era visible. Ahora cada variante define su propio color
  de anillo: `ring-origen-pino` en variantes de fondo claro
  (`primary`/`secondary`/`outline`/`ghost`/`destructive`), `ring-white` en
  `hero`/`heroOutline`.

  `ProducerCard`: 3 props nuevas, todas opcionales y retrocompatibles:

  - `categoryLabel`: pill de categoría superpuesta en la esquina
    superior-derecha de la imagen.
  - `imageFallbackClassName`: color de fondo personalizable para el estado sin
    imagen (antes fijo a un gradiente), con un scrim oscuro (`bg-black/25`)
    siempre aplicado encima para garantizar contraste ≥4.5:1 del texto/badges
    blancos independientemente de cuán claro sea el color elegido.
  - `taglineVariant`: `"plain"` (por defecto, sin cambios) o `"quote"` para
    presentar el tagline como cita editorial (`font-serif italic` con comillas
    tipográficas).

  Estos cambios permiten migrar `HomepageProducersCarousel` de `origen-web`
  (diseño editorial con card local duplicada) al `ProducerCard` compartido de la
  librería sin perder funcionalidad.

## 0.27.3

### Patch Changes

- Hallazgo al preparar esta publicación (no relacionado con el resto de esta
  entrada): typo `origin-*` en vez de `origen-*` en clases de Tailwind de
  **4 componentes** (`Toast` — segunda ocurrencia no cubierta por el fix
  anterior de la variante `default`, `RadioGroup`, `Stepper`, `AlertDialog`)
  — 28 ocurrencias en total. Al no ser un token real de Tailwind, esas
  clases no aplicaban ningún color: `Toast` y `Stepper` (usados de verdad en
  `origen-admin`/`origen-dashboard`/`origen-web`) renderizaban sin los
  colores de marca previstos en esos elementos. Corregido el prefijo en los
  4 archivos. Hallazgo aparte, sin corregir a ciegas: la variante `accent`
  de `RadioGroup` usa `origen-flor`, un color que **no existe** en ningún
  token del design system (no está en `tokens.ts`/`tokens.css`/
  `tailwind.config.ts`) — `RadioGroup` no tiene consumidores reales todavía,
  así que queda igual (prefijo ya corregido, color aún sin resolver) hasta
  que se decida qué color de marca debe representar ese variant — ver tarea
  registrada en `claude-agile`.
- `typography.fontSans`/`--font-sans`: eliminada `"Manrope"` de la pila
  tipográfica sans (petición del humano: "eliminar la tipografía manrope
  sans, esta no debe existir") — pasa a encabezar la pila `"Plus Jakarta
Sans"`, ya presente como segunda opción. Solo cambia el valor por
  defecto/fallback de este paquete; los consumidores (`origen-admin`,
  `origen-dashboard`, `origen-web`) cargan su propia fuente vía
  `next/font/google` y necesitan su propio cambio — ver tareas registradas
  en `claude-agile` para cada repo.

## 0.27.2

### Patch Changes

- `Input`: nueva prop `containerClassName` para el `<div>` raíz (wrapper de
  label + input + footer) — hasta ahora `className` solo llegaba al
  `<input>` interno, así que un consumidor que esperaba controlar el layout
  del `Input` como hijo `flex`/`grid` (p. ej. `className="flex-1"`) no
  tenía ningún efecto real sobre el wrapper, que podía desbordar el
  contenedor junto a un hermano `shrink-0`. Sin cambios de comportamiento
  para los consumidores existentes.

## 0.27.1

### Patch Changes

- Republicación de `0.27.0`: el paquete publicado en npm el 2026-09-04 se
  empaquetó con un `dist/` obsoleto (de un build anterior a que se añadiera
  el tipo de sección `"text"` a `FilterPanel`), por publicarse a mano sin
  reconstruir primero — el código fuente en `main` (commit `f6eefe2`) sí lo
  tenía, pero el `.d.ts`/JS publicados no. Sin cambios de código: mismo
  commit, build limpio (`rm -rf dist && npm run build`), verificado que
  `dist/index.d.ts` incluye el tipo `"text"` antes de publicar.

## 0.27.0

### Minor Changes

- 9bb8648: `FilterPanel`/`FilterSection`: nuevo tipo de sección `"text"` — un campo de
  texto libre (opcionalmente restringido a dígitos vía `numeric: true`), con
  el mismo ciclo de vida de draft/aplicar/limpiar que `chips`/`daterange`/
  `numberrange`/`toggles`.

  Motivado por `origen-admin` (`/admin/orders`), que necesita filtrar por
  `sellerId`/`userId` (IDs de texto libre) dentro del mismo panel compartido
  que ya usa para estado/fecha/importe — ninguno de los 4 tipos existentes
  cubre texto libre, y `FilterPanel` no expone un slot de `children` para
  mezclar campos propios (a diferencia de `FilterSidebar`). Sin cambios de
  comportamiento para los consumidores existentes (unión de tipos extendida,
  sin tocar los 4 tipos ya soportados).

## 0.26.0

### Minor Changes

- `FilterToolbar`: nueva prop `compact` (por defecto `false` — sin cambios para consumidores existentes). Con `compact`, la búsqueda nunca ocupa una fila propia en móvil (siempre `flex-1`, en vez de bajar a una segunda fila en `<sm`) y el botón "Filtros" se muestra solo con icono en `<sm` (el texto reaparece en `sm:` en adelante), con el badge de contador como un círculo superpuesto en la esquina. Pensado para toolbars con más de un botón junto a "Filtros" (p. ej. un botón de "Ordenar" propio vía `actions`) que si no, no caben en una sola línea en el móvil más estrecho.

## 0.25.1

### Patch Changes

- `Dialog`: en móvil, el contenido que no cabe en `max-h-[90dvh]` ahora se puede desplazar en vez de recortarse en silencio sin forma de llegar a él (bug real: casillas de un código de verificación cortadas al fondo de la pantalla, botón de confirmar inalcanzable). El panel exterior ya no se desplaza — solo recorta y mantiene fijos el tirador y el botón de cerrar; es un wrapper interior el que se desplaza, con `DialogHeader`/`DialogFooter` fijos (`sticky`) arriba/abajo de ese scroll para que el título y las acciones sigan siempre visibles. Sin cambios de comportamiento en escritorio.

## 0.25.0

### Minor Changes

- `FilterPanel`: nueva prop `variant` (`"popover" | "drawer"`, por defecto `"popover"` — sin cambios para consumidores existentes). Con `variant="drawer"`, la presentación en escritorio (`≥lg`) pasa de un popover pequeño anclado bajo el botón "Filtros" a un panel deslizante de altura completa desde el borde derecho, con scrim de fondo — mismas secciones tipadas, mismo estado draft y mismo footer "Limpiar/Aplicar" que ya tenía el popover. El bottom sheet de móvil/tablet no cambia. Pensado para listados de gestión donde el consumidor sustituye una barra de filtros siempre visible en escritorio por un botón "Filtros" bajo demanda también ahí — decisión de diseño validada en vivo por el humano tras revertir un intento anterior de sidebar fijo de 280px.

## 0.24.1

### Patch Changes

- eb21d0d: `FilterSidebarPanel`: añadido soporte para `children` (contenido renderizado entre la cabecera y las secciones tipadas — p. ej. un campo de búsqueda o un `Select searchable` de alta cardinalidad), mismo slot que ya tiene `FilterSidebar`. Necesario para migrar los filtros de pedidos/reseñas/productos de `origen-dashboard`, que combinan búsqueda con las secciones tipadas.

## 0.24.0

### Minor Changes

- 9db3eb9: Nuevo componente `FilterSidebarPanel`: variante de `FilterSidebar` pensada para listados de gestión (`origen-dashboard`/`origen-admin`) en vez de catálogos públicos — mantiene el acabado visual de columna lateral fija de `FilterSidebar`, pero con el modelo de interacción de `FilterPanel` (draft local + botón "Aplicar filtros" explícito, en vez de aplicar cada cambio al instante). Resincroniza el draft automáticamente cuando el estado aplicado de `sections` cambia por una vía externa al panel (p. ej. se quita un chip en `ActiveFilterChips`), ya que a diferencia de `FilterPanel` este componente nunca se desmonta entre usos. Comparte el motor de secciones tipadas (`chips`, `daterange`, `numberrange`, `toggles`) con `FilterPanel`/`FilterSidebar`.

## 0.23.11

### Patch Changes

- 4542d11: StatusBadge: añadido el estado `scheduled` ("Programado") a `StatusType`, siguiendo el mismo patrón (pill plano + icono, sin punto indicador) que el resto de estados ya existentes en la librería. Resuelve la inconsistencia entre las 3 implementaciones locales del badge de estado de producto (`ProductStatusBadge` en `origen-admin`, con punto indicador; `ProductMobileList` en `origen-dashboard`, un `StatusBadge` local con su propia paleta) sustituyéndolas por este mismo componente compartido.

## 0.23.10

### Patch Changes

- c90715f: Button: la variante `ghost` (`bg-transparent`, sin borde, `shadow-none`) no tenía ningún límite visual propio en reposo sobre superficies claras — solo el texto y un hover perceptible, reportado como casi imperceptible (ejemplo: botón "Mover a borrador" en `StatusCard` de `origen-dashboard`). Añadido `border border-origen-pino/15` en reposo (mitad de opacidad que `outline`), reforzado a `border-origen-pradera/40` en hover y `border-origen-pino/10` en disabled. Sigue siendo la variante más discreta de las cinco.

## 0.23.9

### Patch Changes

- 5100724: SwipeableRow: la fila deslizable usaba `bg-surface` (= `--crema`, el mismo color que el fondo de página) en vez de `bg-surface-alt` (blanco, el color del contenedor `MobileCardList` que la envuelve) — la fila quedaba literalmente del mismo color que la pantalla, no solo con poco contraste de borde. Afecta a todas las listas móviles que usan `SwipeableRow` (pedidos, productos, reseñas, ofertas flash, facturas, campañas, moderación de productos).

## 0.23.8

### Patch Changes

- af2bf1d: MobileCardList: nuevo token `--border-container` con contraste garantizado sobre `--background`/`--crema` (antes usaba `border-subtle`, casi invisible en apps consumidoras donde ambos tokens tienen poca diferencia de luminosidad).

## 0.23.7

### Patch Changes

- 63144c6: Fix: `CardIconHeader` pintaba el icono en `text-origen-pradera` (~1.9:1 sobre
  el fondo claro del propio tile), violando R25 del manual de diseño. El
  changelog v6.5 (2026-08-06) ya documentaba esta corrección como aplicada,
  pero nunca llegó al componente real. Se corrige a `text-hoja-tinta`
  (≥5.9:1), el token correcto para iconos/texto informativo sobre fondo
  claro. Afecta a todos los consumidores de `CardIconHeader`/`AccordionCard`
  (onboarding, `dashboard/account`, campañas, pagos, seguridad).

  Detectado en `disenador-ux` (auditoría de diseño de
  `bugs-detalle-pedido-productor`, 2026-08-22), bloqueante para migrar
  `SectionAccordion` de `origen-dashboard` a `AccordionCard`.

- f1d2b8a: Fix: `Table` pintaba su `<thead>` con `bg-origen-crema`, que en apps
  consumidoras que definen `--surface`/`--background` como `var(--crema)`
  (caso de `origen-dashboard`) resuelve al mismo valor HSL exacto que el
  fondo de página — la cabecera desaparecía visualmente contra el fondo.
  Se cambia a `bg-surface-alt` (blanco, mismo fondo que el resto de la
  tabla), apoyándose en el borde inferior verde de 2px ya existente
  (`border-b-2 border-origen-pradera/30`) para mantener la separación
  visual cabecera/cuerpo sin depender de que cada app defina sus tokens
  de superficie con valores distintos entre sí.

  Detectado en `origen-dashboard` (reporte del humano, 2026-08-30) —
  afecta también a `origen-admin`, que usa `Table` extensamente.

  `MobileCardList` tiene un problema relacionado (contraste insuficiente
  en móvil, no un color idéntico) que queda pendiente: las opciones
  probadas visualmente (`border-border-strong`, sombra más pronunciada)
  no dieron un resultado limpio sin introducir un token nuevo o reutilizar
  uno con semántica de "activo/énfasis" fuera de su propósito — ver
  `claude-agile/proyectos/origen-UXLibrary/tareas-pendientes.md`.

## 0.23.6

### Patch Changes

- fix(Alert): evitar que el contenido desborde horizontalmente en móvil

  El div interno de `Alert` (`flex-1 space-y-1`) no tenía `min-w-0`, así que
  un texto largo sin espacios dentro de `AlertDescription`/`AlertTitle`
  (p. ej. una API key en un mensaje de error) no podía encogerse ni partirse
  dentro del layout flex y desbordaba el contenedor por la derecha en
  pantallas estrechas. Se añade `min-w-0` y `break-words` al contenedor.

## 0.23.5

### Patch Changes

- fix(app-shell-padding): mapeo estático de clases pb-[...]/bottom-[...] para que Tailwind JIT las detecte

  appShellPaddingClass() y appShellBottomOffsetClass() ahora usan un mapeo estático interno que contiene las 10 combinaciones reales de clases Tailwind. El escáner JIT de Tailwind puede detectar estas cadenas literales en el bundle compilado (dist/), lo que permite que el CSS se genere correctamente.

  Antes: las clases se construían con interpolación de template string, que el escáner JIT nunca detecta.
  Después: las clases se buscan en un mapa y se devuelven como cadenas literales completas.

  El cambio es completamente transparente para los consumidores - la firma de las funciones no cambió, y un console.warn en desarrollo avisa si se usa una combinación no mapeada.

  Fixes .claude/requirements/bug-tailwind-jit-clases-dinamicas.md

## 0.23.3

### Patch Changes

- fix: cn() ya no descarta clases de color de texto/fondo al combinarse con fontSize/backgroundImage personalizados

  - Implementa extendTailwindMerge en utils.ts para registrar explícitamente las claves personalizadas de fontSize (h1, h2, h3, body, small, micro) y backgroundImage (gradient-origen, gradient-menta, gradient-crema) en sus grupos correctos
  - Resuelve bug donde tailwind-merge clasificaba text-{size} custom como si compitieran con text-{color}, descartando la clase de color indebidamente
  - Patrones afectados: todos los 6 variantes de Button (primary, secondary, outline, ghost, destructive, hero) en combinación con cualquier size
  - Añade tests de regresión que renderizen el componente real (no solo buttonVariants aislado) para evitar que este bug resurja

## 0.23.2

### Patch Changes

- Fix Checkbox contrast: use pino (5.4:1) instead of pradera (1.9:1) for checked/indeterminate states in seed and accent variants (R23/R24 compliance)

## 0.23.1

### Patch Changes

- fix(Table): reemplaza opacidad origen-crema/20 por fondo solido origen-nube en fila expandida -- WCAG AA

## 0.18.0

### Minor Changes

- feat(AuthFooter): Add "comprador-login" variant and parametrize navColumn per variant

  - Extend AuthFooterVariant with "comprador-login" for marketplace buyer login footer
  - Add navColumn field to VARIANT_CONFIG to allow per-variant navigation section titles and links
  - Migrate existing NAV_LINKS content to navColumn of login/register/forgot/info variants (no visual changes)
  - New "comprador-login" variant with "Comprar" column linking to /como-funciona, /contacto, /faq
  - CTA "Vende en Origen" links to https://origen-dashboard.vercel.app with versionLabel "Acceso comprador"

## 0.17.1

### Patch Changes

- Corrige `ScrollChipFilter`: el `<div>` envolvente usado cuando se pasa `renderItem` no tenía `shrink-0`, lo que hacía que los chips se comprimieran (con el texto envuelto en varias líneas) en vez de mantener su ancho natural dentro de la fila con scroll horizontal.

## 0.17.0

### Minor Changes

- Extiende componentes para el rediseño de Mi Cuenta (origen-web):

  - `Badge`/`StatusBadge`: añade estados de pedido `confirmed`, `returned`, `refunded` y estados de reseña `review_pending`, `review_approved`, `review_rejected`, `review_flagged`.
  - `ScrollChipFilter`: añade prop `size` (variantes de tamaño con mínimo táctil de 44px) y prop `badge` (contador superpuesto), y prop `renderItem` para permitir que el consumidor controle el elemento raíz de cada chip (p. ej. envolver `Link` de Next.js con prefetch en vez de un `button`).
  - `Button`: añade prop `asChild` (usando `@radix-ui/react-slot`) para poder envolver un `Link` u otro elemento manteniendo los estilos del botón.

## 0.9.0

### Minor Changes

- feat(NutritionDonut): add SVG donut chart component for nutritional macros display

## 0.8.0

### Minor Changes

- b431538: Ajustes de diseño solicitados para `@arcediano/ux-library` 0.5.0:

  - `PageHeader`: nuevas props opcionales `badgeIcon`, `badgeText`, `tooltip` y
    `tooltipDetailed` para soportar el patrón "eyebrow badge + tooltip de ayuda"
    usado en `/dashboard/account`. Retrocompatible.
  - `Table`: el empty state ahora compone `EmptyState` (icono en chip + título +
    descripción + acción opcional) en lugar del emoji anterior. Nuevas props
    opcionales `emptyIcon` (por defecto `PackageOpen` en `text-origen-pino`),
    `emptyDescription` y `emptyAction`.
  - `Button`: la variante `destructive` se rediseña con la estructura de
    `secondary` pero en tonos rojos (`feedback-danger-subtle`/`-text`/`-border`),
    sin fondo sólido. Se añade el token `feedback.danger-border` al preset
    Tailwind.
  - Nuevo molecule `ReviewSummary`: resumen de valoraciones con media general
    (`StarRating`) y desglose de votos por estrella (1-5) en barras de progreso,
    responsive (apilado en móvil, dos columnas en escritorio).
  - Se exporta `MobileScrollSlider` también como alias `Carousel`
    (y `MobileScrollSliderProps` como `CarouselProps`) para mejorar la
    descubribilidad, sin duplicar lógica.

- Add QuantitySelector atom and ProductMobileHeader mobile component

  - QuantitySelector: reusable quantity control with min/max limits and WCAG touch targets
  - ProductMobileHeader: fixed mobile header with framework-agnostic back navigation for product detail pages
