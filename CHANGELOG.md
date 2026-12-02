# Cambios

## 3.0.2 — fuera de beta, versión estable

- Fuentes desde Ajustes › Complementos con un enlace; MangaDex listo para añadir. Lector de manga y manhwa con lectura vertical.
- Subtítulos legibles con los controles abiertos y en pantalla completa; tamaño, color y posición se recuerdan.
- Importación de la lista de MyAnimeList (XML normal o comprimido) y ajuste de idioma del doblaje.
- Las imágenes se guardan en el teléfono: las pantallas ya vistas cargan al instante, también tras reiniciar.
- Avisos, favoritos y valoraciones muestran claramente cuándo están activos, sin animaciones de más.
- Calendario: tocar un día de la semana siguiente ya no bloquea la app y carga ese día.
- El nombre de invitado y los textos fijos ya no aparecen en español con la app en inglés.
- Corrección respecto a 3.0.0: se retiró el banner que se movía al inclinar el teléfono.
- Requiere Android 7 o posterior. La app de Android TV sigue en 2.5.1.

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
