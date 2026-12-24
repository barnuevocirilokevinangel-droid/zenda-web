# Capturas de casos reales

Las imágenes se muestran completas. Mantén los JPEG horizontales en 16:9 y los verticales en 9:16.

Cada tarjeta usa un WebP con el mismo nombre base que el original. Al renovar una captura, actualiza ambos archivos. Exporta el WebP con 1440 px en el lado largo, sin recortar. El visor abre el JPEG a máxima resolución. Si falla una versión, se muestra la otra.

Las rutas se definen en `src/config/cases.js`. Ejecuta `npm test` para comprobar que las extensiones y mayúsculas coinciden con los archivos.

- Dolciangel usa `dolciangel-web.jpg`, `dolciangel-carta-destacado.jpg`, `dolciangel-catalogo.jpg` y `dolciangel-redes.jpg` (vertical).
- King's Barber Shop usa `kings-admin.jpg` y `kings-video-portada.jpg` (vertical).
- Cevichería La Lanchita usa `lanchita-sistema.jpg`.

Para activar el video vertical de King's, agrega `public/casos/kings-video.mp4` y vuelve a compilar y publicar. En desarrollo reinicia Vite. Conserva el JPEG como portada y respaldo.
