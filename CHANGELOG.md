# Cambios

## Android TV 4.2.41 — 19 de diciembre de 2026

Usa Arriba durante una intro marcada para elegir Saltar o Auto. La pantalla de pausa espera dos minutos. El avance y retroceso muestran los segundos. Mejoras en los subtítulos de carteles.

## 4.2.40 — 19 de diciembre de 2026

Se corrigieron algunos errores menores.

## 4.2.39 — 19 de diciembre de 2026

Se corrigieron algunos errores menores.

## 4.2.38 — 19 de diciembre de 2026

- The Batman abre el carrusel predeterminado en móvil.
- La búsqueda de subtítulos se renueva al cambiar de idioma y prioriza español latino o de España según la selección.
- Android TV admite navegación por ejes de mando y el botón Select.

## 4.2.37 — 18 de diciembre de 2026

- Android TV compara la duración de las versiones disponibles al elegir audio latino. El menú indica cuándo la pista activa está sincronizada.
- Manhwa incorpora más fuentes y metadatos.

## 4.2.34–4.2.36

- Las etiquetas SUB y DUB reflejan la selección de audio. En móvil ya no tapan el número del episodio.
- En móvil se recuperaron los controles de Fuentes y se evitó el salto a Descargas al perder la conexión.
- Personalización de Inicio y del orden de las pestañas de Explorar.


## 4.2.8 — Actualizador integrado directo vía GitHub (Android móvil y tablet)

- **Actualizador en la app reparado:** Obtiene el manifiesto y descarga los APK directamente desde GitHub Releases sin depender de enlaces web externos ni sufrir límites de la API (`403`), con respaldo directo para descargar desde el navegador en GitHub.
- Incluye todos los cambios urgentes de `4.2.7` (migración a servidor de mayor capacidad, servidores de respaldo automáticos, cambio `SUB`/`DUB`, modo `Ajustar` por defecto y etiquetas en 12 idiomas).
- Android TV se mantiene en `4.2.6`.

## 4.2.7 — Actualización urgente de migración de servidor, selector SUB/DUB y ajustes de reproductor (Android móvil y tablet)

- **Migración de servidor principal y respaldo automático:** El servidor anterior se saturó por la alta demanda y causó bloqueos al cargar, así que estamos migrando todo a un nuevo servidor principal de mucha mayor capacidad para miles de usuarios. Esta actualización urgente activa servidores de respaldo automáticos que reconectarán al servidor principal en cuanto esté listo. Trabajando solo en la transición; cualquier doblaje o subtítulo temporalmente ausente volverá pronto aún más completo.
- **Selector SUB / DUB y cambio de audio:** Oculta `DUB` en episodios sin doblaje disponible, corrige el cambio de pista al pulsar `DUB` y conserva los subtítulos al cambiar de doblaje.
- **Reproductor móvil y ajuste estándar:** Modo `Ajustar` (Fit) estándar por defecto sin recorte automático, fila de controles en una línea sin desbordes ni círculos vacíos, y píldoras con etiqueta (`Auto`, `Saltar`, `Luces`, `Ajustar`).
- **Idiomas y notificaciones:** Etiquetas de relleno (`Canon`, `Canon del anime`, `Mixto`, `Relleno`, `Ocultar relleno`) traducidas en los 12 idiomas junto al aviso de migración en notificaciones.
- Android TV se mantiene en `4.2.6`.

## 4.2.6 — Sincronización de Audio Latino basada en IA (Beta), 4K en Español, estabilidad en películas TV y subtítulos ultrarrápidos (Android móvil, tablet y Android TV)

- **Sincronización de Audio Latino basada en IA (Beta):** ahora puedes ver películas y anime en 4K / 1080p HD en Español Latino en tiempo real con alineación automática en el dispositivo y ajuste fino en vivo desde el menú de Audio (en entrenamiento activo; pronto más idiomas).
- **Estabilidad de Películas en Android TV:** conmutación automática mejorada entre servidores de respaldo y paso automático a 1080p en televisores cuya decodificación por hardware rechace pistas 4K.
- **Subtítulos en Español en menos de 1 segundo y Hardsubs unificados:** traducción progresiva mucho más rápida, separación entre Español (Latino) y Español (España), protección inteligente de nombres propios de personajes y tipografía hardsub nítida unificada en Teléfono y TV.
- **Pistas multi-audio y 5.1 restauradas:** se muestran todas las pistas envolventes y de alto bitrate reproducibles con etiquetas regionales claras (`Latino` / `Castellano`).
- **Coincidencia exacta de series, dramas turcos, VPN y móvil:** corregidos los animes que abrían otra secuela o serie, reparada la reproducción de episodios en series turcas, rotación horizontal en pantalla completa para videos descargados, mejor compatibilidad con VPN activas, correcciones en búsqueda móvil y Explorar, y mejoras en los 12 idiomas.

## 4.2.5 — Subtítulos en español y películas en Android TV (Android móvil, tablet y Android TV)

- **Subtítulos fiables en películas y series de Android TV:** los subtítulos cargan correctamente aunque tengas el audio preferido de anime en Doblaje.
- **Menú de subtítulos mejorado en TV:** Español aparece al principio de la lista con foco correcto del mando, cierre suave con confirmación al seleccionar idioma y mejor clasificación de pistas completas en películas largas.

## 4.2.4 — Sincronización de MyAnimeList corregida (Android móvil, tablet y Android TV)

- **Importación y sincronización de MyAnimeList reparada:** compatibilidad con nombres de usuario, enlaces de perfil y listas grandes (300–1000+ títulos) junto con sincronización bidireccional estable en móvil y Android TV.

## 4.2.3 — Corrección de pantalla negra en móvil, HDR10/HLG/Dolby Vision y subtítulos personalizados (Android móvil, tablet y Android TV)

- **Pantalla negra y audio en segundo plano corregidos:** restaurada la transparencia del reproductor hardware en móvil y silenciado automático al abrir inicio de sesión o bienvenida.
- **4K HDR10 / HLG / Dolby Vision según pantalla:** activación automática de modo HDR solo cuando tanto el dispositivo como el vídeo lo soportan, más carga manual de subtítulos `.srt`/`.vtt`/`.ass` y menor consumo de memoria RAM.

## 4.2.2 — Motor nativo Media3 ExoPlayer, reproducción sin caídas y fluidez 60 FPS (Android móvil, tablet y Android TV)

- **Media3 ExoPlayer nativo en móvil y Android TV (`verCode=4241`):** decodificación por hardware con estimación persistente de ancho de banda, cola asíncrona de MediaCodec, política resiliente de 6 reintentos en HLS/MP4, cambio de calidad en caliente sin reiniciar el reproductor, y aislamiento limpio de PiP y pantalla completa.
- **Relays HTTP con keep-alive y caché DNS en todas las categorías:** eliminadas miles de consultas DNS síncronas al reescribir listas HLS y añadido pooling TCP/TLS con reintentos en Anime (SUB/DUB y doblajes externos ES/PT-BR/HI), Películas, Series 4K, Series turcas y +18.
- **Subtítulos sincronizados sin parpadeos y sin dubtitles en doblaje:** reloj monotónico con barrera de búsqueda (`seek fence`), renderizado por eventos (0 Hz en pausa), contorno hardsub nítido sin blur con soporte CJK/RTL, traducción nativa ML Kit + caché de 30 días, subtítulos de Películas y Series restaurados en Android TV y dubtitles automáticos desactivados en pistas dobladas.
- **OLED negro puro y navegación fluida a 60 FPS:** eliminados todos los `backdrop-filter` filtrados en desplazamiento (manteniendo la barra inferior translúcida en móvil), imágenes TMDB limitadas a `w780`/`w500` sin picos 4K en RAM, eliminadas tormentas de `MutationObserver` en segundo plano y navegación D-pad estable a 60 FPS en Android TV.

## 3.1.8 — Doblaje Portugués (Brasil), selector multi-audio restaurado, reproductor 60 FPS y portada instantánea (Android móvil y tablet)

- **Doblaje nativo en Portugués de Brasil (`Português (Brasil) Dub`):** nueva fuente integrada (`BrazilDubSource`, privada solo en la app) con selección automática de mayor bitrate (`1080p` ~`8.85 Mbps` / `720p` ~`9.84 Mbps`), normalización de segmentos fMP4 a `video/mp4`, capítulos de intro/outro y bandera de Brasil en el menú de Audio (deduplicado frente a pistas `pt-BR` nativas).
- **Selector multi-audio en todo el anime (`Audio · N`) y corrección de pistas:** añadido el botón directo `Audio · N` junto a `SUB | DUB` bajo el reproductor en episodios de anime, corregido el acceso al panel desde la barra inferior, priorizadas variantes con pistas de audio en el selector de calidad, ampliado el margen de resolución de CNO (`14 s`) para evitar caídas a fuentes de 2 pistas y corregida la colisión Latino/Castellano en `SpanishDubSource`.
- **Reproductor fluido sin tirones:** eliminados los recálculos de layout (`getBoundingClientRect`) y lecturas de `localStorage` a 60 FPS dentro del motor de hardsubs (`~0.001 ms` por fotograma estable), retiradas las lecturas periódicas de GPU `drawImage`/`getImageData` durante la reproducción y desactivado `backdrop-filter` sobre vídeo en directo.
- **Portada principal instantánea (`~210 ms`):** paralelizado `alMeta(FOCUS)`, pre-decodificación inmediata del logotipo y póster principal, y retorno en `0 ms` para las portadas curadas sin bloquearse esperando TMDB.
- Android TV se mantiene en `3.0.12`.

## 3.1.7 — Soporte completo en vietnamita y hardsubs auto-traducidos por defecto en todas las categorías (Android móvil y tablet)

- **Interfaz completa en vietnamita (`Tiếng Việt`):** navegación inferior (`Trang chủ · Khám phá · Mới · Thư viện · Cộng đồng`), portada (temporadas y sinopsis traducidas), Explorar, Biblioteca, reproductor, bienvenida y Ajustes traducidos al vietnamita.
- **Hardsubs auto-traducidos al vietnamita por defecto en TODAS las categorías:** al elegir vietnamita se activan automáticamente el audio original y los subtítulos incrustados en canvas (hardsub) en Anime, Películas, Series, Series turcas y +18; cuando un título no tiene subtítulos nativos en vietnamita, la app traduce automáticamente en tiempo real la mejor pista disponible (inglés, español u otro idioma) con tipografía nítida para tildes vietnamitas.
- **Motor de traducción desbloqueado (42 idiomas):** eliminados los límites antiguos de 7 idiomas en `/api/es`, `LocalOrigin` y `CaptionTranslator` (ML Kit en el dispositivo), con descarga silenciosa del modelo en segundo plano para mostrar la primera línea sin esperas.
- **Filtro anti-subtítulos corruptos de OpenSubtitles y soporte de rutas locales:** detecta y descarta automáticamente subtítulos mal etiquetados o con codificación rota (p. ej. árabe en mojibake marcado como `vi`) para activar la auto-traducción limpia, además de habilitar subtítulos locales `/api/` en CNO, series turcas y +18.
- Android TV se mantiene en `3.0.12`.

## 3.1.6 — Portada deslizable al instante, banners en Últimos episodios, iconos centrados y audio pulido (Android móvil y tablet)

- **Portada principal rápida, deslizable y con logotipos artísticos:** corregido el bloqueo del gesto táctil en Android WebView (`touch-action: pan-y` + arrastre nativo), carga 4–5× más rápida (`w1280` + logos `w500`), pintura sincronizada de fondo y título, y logotipos artísticos TMDB en anime, películas y series.
- **Banners de Últimos episodios corregidos (Inicio y Novedades):** eliminados los esqueletos vacíos en las tarjetas de últimos episodios; cada tarjeta muestra su arte de inmediato y actualiza a banners panorámicos `1280×720`.
- **Barra de iconos centrada en fichas:** corregido el desbordamiento horizontal en fichas con tráiler y descarga (como *Blue Box*), manteniendo todos los botones centrados dentro de la pantalla.
- **Títulos fieles al idioma elegido:** desactivada la sobreescritura a títulos en español cuando la app está configurada en inglés u otro idioma.
- **Selector de audio sin duplicados:** ocultadas pistas externas redundantes de español cuando el vídeo ya incluye pistas nativas de Español (España / Latinoamérica) funcionales.
- Android TV se mantiene en `3.0.12`.

## 3.1.5 — Doblaje Español nativo, Add-ons Stremio, 4K ampliado, Series turcas unificadas y pulido total (Android móvil y tablet)

- **Doblaje en español nativo (Latino y Castellano):** nueva fuente integrada (`Español Dub`, privada solo en la app) con sondeo paralelo de calidades y selección automática del mejor bitrate (`1080p`/`720p`) directamente desde el menú de Audio del reproductor.
- **Importador de Add-ons de Stremio (`manifest.json`):** sustituye la caja manual de HLS en **Fuentes y complementos**, compatible con Anime, Películas y Series con prioridad 4K y fuentes integradas marcadas como privadas.
- **Reproductor instantáneo y corrección de «Siguiente episodio»:** Play/Pausa responde al instante en el toque (`pointerdown`, `~1 ms`), eliminados gestos duplicados y corregido el fallo del anillo blanco gigante en el aviso de siguiente episodio.
- **Portada principal sin retrasos y esqueletos GPU nítidos:** título, logotipo y arte de portada se muestran juntos desde el primer fotograma, sin esperas ni retrasos en títulos de fichas.
- **Fila 4K ampliada (Películas + Series):** 62 títulos 4K reales verificados (38 películas + 24 series top como *Interstellar*, *Game of Thrones*, *Inception*, *Breaking Bad*, *Stranger Things*) visibles juntos en Inicio y en la página 4K.
- **Series turcas unificadas en Explorar y Búsqueda:** nueva píldora nativa `Series turcas` dentro de **Explorar** con carrusel destacado + catálogo completo, y resultados turcos integrados en la búsqueda global.
- **Metadatos, banners 1080p y correcciones clave:** títulos y descripciones completas en episodios turcos y 18+, banners 1080p nítidos sin desenfoque en fichas 18+, auto-recuperación de carátulas en Biblioteca con aviso de conexión de AniList, margen superior limpio en Calendario, botón «Ver detalles» despejado en Manga, Comunidad con carga instantánea en caché y **12 idiomas** (añadidos vietnamita `vi` y chino `zh`).
- Android TV se mantiene en `3.0.12`.

## 3.1.4 — Subtítulos incrustados, Enviar a TV, háptica y grandes correcciones (Android móvil y tablet)

- **Subtítulos incrustados (hardsub) activos por defecto:** subtítulos quemados sobre canvas con contorno nítido en anime, películas y series (desactivable desde Ajustes › Subtítulos), junto con detección directa de hasta 40 idiomas con banderas reales, traducción automática a 42 idiomas y corrección de subtítulos en español en el panel de descargas.
- **Enviar a TV (Cast to TV):** botón nativo en el reproductor con **Receptor TV por Wi-Fi local (LAN)** (funciona en cualquier navegador de Smart TV), descubrimiento **SSDP/DLNA**, **Cast inalámbrico del sistema** y **apps externas de Cast** (opción para ocultar o activar en Ajustes › Reproducción).
- **Háptica y vibraciones nativas:** respuesta táctil con selector de intensidad (**Suave / Normal / Fuerte**) y activación general desde Ajustes › General.
- **Búsqueda en «Todo» arreglada y ampliada:** busca en paralelo en Películas, Series, Anime y Manga/Manhwa con ordenación por relevancia unificada.
- **Doblaje en hindi corregido:** selección real de la pista de audio en hindi en el reproductor y verificación previa por episodio.
- **Sección Manhwa y Manga ampliada:** pestañas de origen (`Todo · Manhwa · Manga · Manhua · Novelas ligeras`), 16 filtros de género, ordenación y cuadrícula con carga infinita.
- **Más mejoras desde 3.1.1:** página **4K** rediseñada con respaldo automático de mirrors, filtros contextuales y «¿Qué ver?» (25 géneros), carátulas en máxima resolución en todos los catálogos (incluida sección +18 aislada con control de edad), botones de **Reintentar / Cambiar fuente** ante errores del reproductor y recuperación rápida de pantalla.
- Android TV se mantiene en `3.0.12`.

## 3.1.1 — Ajuste de red por defecto (Android móvil y tablet)

- **DNS Anti-bloqueo (`xdp.es`) desactivado por defecto:** pasa a ser opcional desde Ajustes › Red y DNS (Anti-bloqueo) en lugar de venir activado al instalar.

## 3.1.0 — Big Ass Update (Android móvil y tablet)

- **RE:OTAKU TV — Películas, Series y 4K real:** 22 películas 4K reales verificadas (`3840px` / `2160p`), catálogo ordenado por popularidad y verificación de reproducción en el banner principal.
- **DNS anti-bloqueo integrado (`xdp.es`):** DNS-over-HTTPS integrado para saltarse bloqueos de IP de Cloudflare (LaLiga/España) sin VPN, con verificación TLS SNI real, botón de prueba en Ajustes y respaldo automático al DNS del sistema sin afectar a otras apps.
- **Descargas por lotes con selector de audio y subtítulos:** descarga un episodio, `+5` o temporadas completas eligiendo calidad (`1080p/720p/480p`), idioma de audio y subtítulos, con audio multiplexado offline y el doble de velocidad.
- **Subtítulos de Películas y Series + OpenSubtitles:** corregida la carga de VTT largos (20+ idiomas) y búsqueda en OpenSubtitles por IMDb + traducción automática.
- **Búsqueda en 5 pestañas y Explorar mixto:** `Todo · Anime · Películas · Series · Manga` y tendencias mixtas; los 7 idiomas (`es, en, ja, pt, fr, it, de`) cubren toda la interfaz incluida la barra inferior.
- **Pulido visual y rendimiento:** reproductor OLED a pantalla completa sin márgenes, modo Ambiente corregido, cápsula flotante del mini-reproductor, bandeja compacta de idiomas `+N`, esqueletos de carga en GPU y APK ARM de `21,5 MB`.
- Android TV se mantiene en `3.0.12`.

## 3.0.2 — fuera de beta, versión estable (lanzamiento oficial)

- Fuentes desde Ajustes › Complementos con un enlace; MangaDex listo para añadir. Lector de manga y manhwa con lectura vertical.
- Subtítulos legibles con los controles abiertos y en pantalla completa; tamaño, color, grosor y posición se recuerdan.
- Reproductor mejorado: se elimina el desenfoque forzado de spoilers y el botón de audio inactivo del menú; la pausa se mantiene pausada con efecto de alejamiento y blanco y negro.
- Importación de la lista de MyAnimeList (XML normal o comprimido hasta 12 MiB, con selector de `.xml` corregido) y ajuste de idioma del doblaje.
- Caché de imágenes en disco (carga en 0,5–1 s al reabrir) y arranque en frío más rápido con carátulas `w780`; corregidos los carteles en blanco y la doble carga de portada.
- Sinopsis y títulos de episodios restaurados (corrección de resúmenes en otros idiomas como *Dark Machine* y detección real de texto japonés frente a mayúsculas latinas).
- Tabletas en horizontal (`TABLET-FIT` para pantallas `>1023 px`, barra fija y cambio de portada por diapositiva) y compatibilidad CSS para WebViews antiguas (mínimo Android System WebView 105+).
- Avisos, favoritos y valoraciones muestran claramente cuándo están activos, sin animaciones de más.
- Calendario: tocar un día de la semana siguiente ya no bloquea la app y carga ese día.
- El nombre de invitado (`Invitado`), el diálogo de importación, el aviso sin conexión y más de 50 textos fijos ya no aparecen en español con la app en otros idiomas; 48 avatares incluidos en el primer inicio.
- Corrección respecto a 3.0.0: se retiró el banner que se movía al inclinar el teléfono.
- Próximamente: pulido completo de filas y historial de Manga, reintentos automáticos ante `503`, Android TV `3.0.2` (enfoque en Perfil y subtítulos en español) e iOS (TestFlight en Discord).
- Requiere Android 7 o posterior (WebView 105+). La app de Android TV sigue temporalmente en 2.5.1.

## 3.0.0 — fuera de beta

- Reproductor nuevo: controles más limpios, toques inmediatos, lista de episodios dentro del reproductor (horizontal o vertical) y botones de episodio anterior y siguiente.
- El vídeo ya no se reinicia solo: si el enlace caduca, se renueva sin cortar la reproducción.
- Subtítulos en español e inglés siempre disponibles, opción de subtítulos incrustados (hardsub) y disponibilidad de sub y doblaje en cada serie.
- Manga listo para leer: MangaDex incluido, «Seguir leyendo» y pestaña Manga en la biblioteca.
- Portadas con el logotipo de cada serie, valoraciones doradas, arte vertical en las fichas y banner que se mueve al inclinar el teléfono (se puede desactivar).
- «Parecidos» más acertados, opción de ocultar lo que ya tienes, búsqueda más rápida y GIF en los comentarios.
- APK de teléfono de 20 MB (antes 71 MB). La nueva app de TV llegará pronto.


## 2.4.7 — calidad y legibilidad de las fichas de TV

- Fondos originales, imágenes de episodios de 780 px y logotipos más legibles.
- Mayor contraste, enfoque del mando más claro y sinopsis completa desplazable.
- Marcadores numerados para imágenes ausentes y corrección de la doble acción de volver.


## 2.4.6 — conexión con AniList

- Inicio de sesión por código de autorización y secreto protegido en el servidor.
- Verificación de cuenta antes de guardar la conexión en móvil y TV.
- Importación de biblioteca y progreso; validación de estado y protección frente a respuestas repetidas.


## 2.4.5 — nueva experiencia de TV

- Inicio con logotipos y filas variadas; siete fondos de color.
- Búsqueda con teclado del sistema y navegación por temporadas.
- Mejor numeración de episodios y mensajes de disponibilidad.
- Configuración en cuatro pasos, ajustes con grandes tarjetas y lista vacía más clara.
- Paquetes móviles alineados con la versión 2.4.5 del feed compartido.


## 2.4.2 — últimas mejoras de Android

- Últimos cambios del reproductor y de la interfaz móvil.
- Actualizaciones de AniList, importación y sincronización de biblioteca.
- Retirada de tarjetas de Seguir viendo con opción Deshacer.
- Mejoras de actualización y del ciclo de vida de Android.
- Logotipos de TV en el idioma seleccionado y cachés separadas por idioma.


## 2.4.0 — subtítulos y experiencia TV

- Subtítulos de TV alineados con móvil: temporada correcta, pistas completas, selección de idioma y reintentos.
- Traducción por lotes sin perder líneas ni cambiar los tiempos; cancelación al cambiar episodio o idioma.
- Nueva configuración inicial para TV, guía del mando e importación opcional de bibliotecas.
- Tema predeterminado de TV igual que móvil: negro, superficies neutras, botones blancos y acento azul.
- Conexión de AniList desde la ventana de cuenta del móvil; sincronización opcional.


## 2.3.1 — mejoras de navegación y catálogo

- **Navegación inferior:** corregido el recorte de las etiquetas en la barra inferior de Comunidad.
- **Arte de portada:** añadido un respaldo de AniList para las tarjetas destacadas de Explorar cuando falla la imagen de TMDB.
- **Rutas no encontradas:** localizados los mensajes de la ruta 404 en los siete idiomas de la aplicación.

## 2.2.0 — Android TV y mejoras de reproducción

- Nueva aplicación para Android TV.
- Selector de doblaje en inglés, con subtítulos en el idioma elegido.
- Rueda de episodios, personajes y voces.
- Correcciones de imágenes y nombres para cada temporada.
- Correcciones del vídeo verde y de la reproducción en el primer intento.

## 2.1.20 — cabecera fija y panel de chat

- **Los botones de la cabecera responden siempre.** La barra se mantiene visible al desplazarse, y chat, actualizar, avisos y menú abren con un toque.
- **Panel de chat a sangre en móvil**, con cabecera propia, presencia en directo y cierre.
- **Ajuste tipográfico y de aire** en cabecera, Comunidad, tarjetas y compositor.
- **Comunidad** con pestañas Foro/Chat en vivo, recuentos reales y tarjetas con último mensaje.
- **Se retira la voz:** sin salas, cámara ni notas de voz. Los mensajes antiguos de ese tipo se muestran como «Mensaje de voz · ya no disponible».
- Misma firma e id de paquete para instalar encima sin perder datos.

## 2.1.19 — correcciones de la beta pública

- **Foto de perfil y portada con más resolución.** Los avatares se recortan a 512 px con más calidad (WebP 0.92).
- **Android TV.** Banner y lanzador de TV; navegación con D-pad, foco visible y activación con OK/Enter.
- **Más redes publicitarias bloqueadas** dentro de reproductores incrustados.
- **Chat en vivo en la cabecera**, con presencia en directo, historial, GIF y envío.
- **Actualizaciones de interfaz sin reinstalar.** La capa de interfaz consulta `/ota.json` y aplica parches CSS/JS sobre el APK. Los cambios nativos siguen necesitando un APK nuevo.
- Misma firma e id de paquete para instalar encima sin perder datos.

## 2.1.18 — primera beta pública

- Arquitectura propia: cáscara nativa mínima + motor empaquetado, sin frameworks grandes.
- Resolver de fuentes con reintento automático y reproductor HLS propio (SUB/DUB y subtítulos ES).
- Fichas desde AniList y TMDB con títulos y sinopsis en español.
- Biblioteca, historial y progreso locales.
