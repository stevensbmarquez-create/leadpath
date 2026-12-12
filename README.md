# LeadPath

App web progresiva (PWA) de resúmenes de libros en español: liderazgo, productividad, comunicación, persuasión, finanzas, hábitos y seguridad.

- 📚 20 resúmenes originales en `content/`
- 📖 Lector con progreso, tamaño de letra y modo oscuro
- 🎧 Audio en español (Web Speech API) con resaltado de la frase que se lee
- 🔥 Meta diaria, racha e historial
- ⭐ Favoritos y frases destacadas
- ✨ Resumen a pedido y 💬 «Preguntarle al libro» (opcionales, vía API de Anthropic)
- 💵 Control de gasto mensual con tope

**👉 Lee [GUIA.md](GUIA.md)** para instalarla y publicarla paso a paso.

## Comandos

```bash
npm install          # instalar dependencias
npm run dev          # desarrollo en http://localhost:5173 (incluye /api local)
npm run build        # compilar para producción
npm run check-content  # validar los resúmenes de content/
```

## Stack

React + Vite + TypeScript + Tailwind · vite-plugin-pwa · IndexedDB (`idb`) · función serverless en Vercel (`api/[route].ts` → `server/handler.ts`) con el SDK oficial de Anthropic.
