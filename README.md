# WeareZenda

La portada combina contenido, casos reales y una solicitud de auditoría. El equipo recibe los datos en Zenda OS, colección `leads` de Firestore.

## Ajustes del embudo

En [src/config/funnel.ts](src/config/funnel.ts) se editan las dos rutas de video, el teléfono de WhatsApp con prefijo de país sin signos, los bloques de mañana y tarde en formato de 24 horas y los días de cierre adicionales. Publica los cambios para aplicarlos.

- Coloca los videos en `public/videos/vsl-zenda.mp4` y `public/videos/confirmacion-zenda.mp4` antes de compilar o indica URLs HTTPS directas a los archivos. Si faltan se muestra la portada. Reinicia Vite tras agregar archivos locales.
- La agenda propone los próximos cinco días de lunes a viernes en Lima. Excluye feriados fijos. Agrega feriados móviles o cierres particulares a `closedDates` con formato AAAA-MM-DD.
- El resumen guardado en la pestaña permite recargar `/confirmacion`. El horario es una solicitud. Para impedir reservas simultáneas, el flujo externo debe validar disponibilidad, bloquear el cupo al recibir la confirmación y liberar los pendientes según la política del equipo.

## Integración con n8n

Configura `N8N_WEBHOOK_URL` en Vercel (Production) y vuelve a desplegar. Usa la URL de producción del webhook POST, sin prefijo VITE_. En desarrollo se lee del entorno del proceso de Vite.

`POST /api/leads` recibe JSON. Valida `name`, `business`, `industry`, `bottleneck`, `whatsapp`, `modality`, `date` y `time`. Reenvía esos campos con teléfono normalizado (+51), `source` igual a `web-zenda`, `timeZone` igual a `America/Lima` y `createdAt` en ISO 8601.

El webhook debe contestar con un estado 2xx. Devuelve `{"whatsappSent":true}` solo si se envió el WhatsApp. Así se activa la instrucción de responder CONFIRMADO. Si el webhook falta o falla, la función responde HTTP 200 al formulario válido con `forwarded:false` y la página ofrece confirmar por WhatsApp manualmente. El cliente intenta guardar la solicitud en Firestore por separado. No hay reenvío automático de solicitudes anteriores.

## Desarrollo

Ejecuta `npm ci` y `npm run dev` para iniciar Vite con el endpoint local. Usa `npm run build` para verificar TypeScript y generar `dist`. En producción Vercel sirve la ruta de API desde [api/leads.ts](api/leads.ts).
