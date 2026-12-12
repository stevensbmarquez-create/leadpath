# Guía de LeadPath para principiantes

Esta guía explica, paso a paso y sin dar nada por sabido, cómo:

1. Correr la app en tu computadora (opcional)
2. Subir el código a GitHub
3. Publicarla gratis en Vercel
4. Sacar la clave de API en console.anthropic.com y configurarla
5. Instalar la app en tu Android desde Chrome
6. Usarla día a día, con notas sobre el audio y los costos

> **Importante:** la app funciona completa **sin** clave de API: biblioteca, lector, audio, hábitos, favoritos y frases. La clave solo activa dos funciones: **Resumen a pedido** y **Preguntarle al libro**.

---

## 0. ¿Qué hay en la carpeta?

```
leadpath/
├── content/          ← los 20 resúmenes (un archivo .json por libro)
├── src/              ← la app que ves en el celular (React)
│   ├── pages/        ← cada pantalla: Inicio, Biblioteca, Lector, Chat…
│   ├── data/         ← dónde y cómo se guardan tus datos (capa separada para la Fase 2)
│   ├── ai/           ← llamadas a la IA y control de gasto
│   └── plans/        ← estructura de planes gratis/premium (Fase 2)
├── server/handler.ts ← lógica del servidor (único lugar donde se usa la clave)
├── api/[route].ts    ← la "función serverless" que Vercel ejecuta
├── public/           ← íconos de la app
├── GUIA.md           ← esta guía
└── package.json      ← lista de piezas que usa el proyecto
```

---

## 1. Correr la app en tu computadora (opcional)

Puedes saltarte este paso e ir directo a publicar en Vercel (paso 2 y 3). Sirve si quieres ver o cambiar la app antes de publicarla.

1. **Instala Node.js**: entra a <https://nodejs.org>, descarga la versión **LTS** e instálala (siguiente, siguiente, finalizar).
2. **Descomprime** la carpeta `leadpath` donde quieras, por ejemplo en Documentos.
3. **Abre una terminal dentro de la carpeta**:
   - Windows: abre la carpeta, haz clic en la barra de direcciones, escribe `cmd` y presiona Enter.
   - Mac: clic derecho sobre la carpeta → «Nueva terminal en la carpeta».
4. Escribe este comando y presiona Enter (descarga las piezas; tarda 1–2 minutos y solo se hace una vez):
   ```
   npm install
   ```
5. Arranca la app:
   ```
   npm run dev
   ```
6. Abre en el navegador la dirección que aparece: <http://localhost:5173>.
   Para verla como celular: en Chrome presiona `F12` y luego el ícono de teléfono 📱.
7. Para detenerla: en la terminal presiona `Ctrl + C`.

**IA en tu computadora (opcional):** copia el archivo `.env.example`, renómbralo `.env.local` y escribe dentro tu clave y tu código de acceso (ver paso 4). Ese archivo nunca se sube a GitHub.

**Revisar los resúmenes:** si agregas o editas un archivo de `content/`, ejecuta `npm run check-content` y te dirá si el formato está bien (5–7 ideas, 150–250 palabras por idea, etc.).

---

## 2. Subir el código a GitHub

Vercel publica la app tomando el código desde GitHub.

1. Crea una cuenta gratis en <https://github.com>.
2. Arriba a la derecha: **+** → **New repository**.
   - Nombre: `leadpath`
   - Marca **Private** (privado).
   - Clic en **Create repository**.
3. En la página que aparece, haz clic en el enlace **«uploading an existing file»**.
4. Arrastra **todo el contenido** de la carpeta `leadpath` (las carpetas `content`, `src`, `api`, `server`, `public`, `scripts` y los archivos sueltos).
   **No** subas la carpeta `node_modules` ni el archivo `.env.local` si los tienes.
5. Abajo, clic en **Commit changes**.

> Si prefieres, puedo hacer este paso por ti: crea el repositorio vacío y dime su nombre.

---

## 3. Publicar en Vercel (gratis)

1. Entra a <https://vercel.com> → **Sign Up** → elige el plan **Hobby** (gratis) → **Continue with GitHub**.
2. En el panel: **Add New… → Project**.
3. Busca tu repositorio `leadpath` → **Import**. (Si no aparece, clic en «Adjust GitHub App Permissions» y dale acceso.)
4. Vercel detecta solo que es un proyecto **Vite**. No cambies nada.
5. Clic en **Deploy** y espera 1–2 minutos.
6. ¡Listo! Te dará una dirección como `https://leadpath-tuusuario.vercel.app`. Ábrela: la app ya funciona (sin IA todavía).

Cada vez que cambies algo en GitHub, Vercel vuelve a publicar solo.

---

## 4. Clave de API de Anthropic (para activar la IA)

### 4.1 Crear la cuenta y cargar saldo

1. Entra a <https://console.anthropic.com> y crea una cuenta (es distinta de la cuenta de claude.ai).
2. Ve a **Settings → Billing** (Facturación) y agrega una tarjeta y un crédito inicial, por ejemplo **USD 5**. La API se paga por uso, aparte de cualquier suscripción de Claude.
3. **Muy recomendado:** en **Settings → Limits** pon un **límite de gasto mensual** (por ejemplo, USD 5). Es una segunda protección además del tope que tiene la app.

### 4.2 Crear la clave

1. Ve a **Settings → API Keys → Create Key**.
2. Ponle un nombre, por ejemplo `leadpath`.
3. Copia la clave (empieza con `sk-ant-…`). **Solo se muestra una vez.** Guárdala en un lugar seguro.

> 🔒 **Nunca** pegues la clave en la app, en un chat, en WhatsApp ni en GitHub. Va **únicamente** en Vercel (paso siguiente). Así la clave vive en el servidor y nunca llega al navegador.

### 4.3 Configurar la clave en Vercel

1. En Vercel, abre tu proyecto → **Settings → Environment Variables**.
2. Agrega estas dos variables (botón **Add** para cada una):

   | Nombre (Key)        | Valor (Value)                                                                  |
   |---------------------|---------------------------------------------------------------------------------|
   | `ANTHROPIC_API_KEY` | la clave que copiaste (`sk-ant-…`)                                              |
   | `APP_ACCESS_CODE`   | un código que tú inventas, largo y difícil, por ejemplo `faro-ronda-7391-norte` |

   El **código de acceso** evita que un desconocido que encuentre tu dirección use tu saldo. La app te lo pedirá una vez.
3. Ve a **Deployments**, en el último despliegue haz clic en **⋯ → Redeploy**. (Las variables nuevas solo se aplican al volver a publicar.)
4. Abre la app → ⚙️ **Ajustes → Inteligencia artificial**:
   - Debe decir **«clave configurada ✓»**.
   - Escribe tu **código de acceso** (el mismo de `APP_ACCESS_CODE`).

Modelos configurados por defecto (puedes cambiarlos en Ajustes):
- Chat «Preguntarle al libro»: `claude-haiku-5-5` (económico)
- Resumen a pedido: `claude-sonnet-5-5` (más capaz)

---

## 5. Instalar la app en tu Android

1. Abre **Chrome** en el celular y entra a tu dirección de Vercel.
2. Toca el menú **⋮** (arriba a la derecha) → **«Instalar aplicación»** o **«Agregar a la pantalla principal»** → **Instalar**.
3. Aparecerá el ícono **LeadPath** en tu pantalla de inicio. Se abre a pantalla completa, como una app normal.
4. La biblioteca funciona **sin internet** después de la primera vez (la IA sí necesita conexión).

**Voz en español:** si el audio no suena o suena en inglés, ve a *Ajustes del teléfono → Sistema → Idiomas → Salida de texto a voz* → motor **Speech Services de Google** → instala los datos de voz en **Español** (por ejemplo, Estados Unidos o México). Luego elige la voz en LeadPath → Ajustes → Audio.

---

## 6. Uso diario

- **Hoy:** tu meta diaria (anillo), tu racha y el libro recomendado del día.
- **Lector:** desliza con *Anterior / Siguiente*. **A− / A+** cambian el tamaño de la letra y 🌙 activa el modo oscuro. Cada idea que terminas (con *Siguiente* o escuchándola completa) suma a tu meta.
- **Frases destacadas:** mantén presionado un texto para seleccionarlo y toca **⭐ Destacar frase**. En la página final también puedes guardar la «frase para recordar».
- **Guardado:** tus libros favoritos (♡) y tus frases.
- **Progreso:** meta diaria (+/−), racha actual, mejor racha, calendario de 5 semanas e historial.
- **Ajustes → Tus datos:** exporta una copia de seguridad de vez en cuando. Todo se guarda solo en tu teléfono.

### ⚠️ El audio y la pantalla apagada

**Qué pasa:** el audio usa la voz del propio navegador (Web Speech API). En Android, Chrome **detiene esa voz cuando la pantalla se apaga** o cuando cambias a otra app. Es una limitación del navegador, no de LeadPath.

**Qué hice para que no te afecte:**
1. **Pantalla encendida mientras escuchas** (activada por defecto en Ajustes → Audio): mientras suena el audio, la pantalla no se apaga sola. Puedes bajar el brillo al mínimo.
2. **Aviso automático:** si el audio se corta, al volver a la app verás un mensaje y podrás continuar con ▶ desde la misma frase.
3. La lectura va **frase por frase**, lo que evita otro corte conocido de Chrome en textos largos y permite resaltar la frase que se lee.

**Solución definitiva (propuesta para la Fase 2):** generar el audio en el servidor con un servicio de voz (por ejemplo, Google Cloud Text-to-Speech, Azure o ElevenLabs), guardarlo como archivo MP3 y reproducirlo con un reproductor de audio normal. Así el sonido **sigue con la pantalla apagada** y aparece en los controles de la pantalla de bloqueo. Tiene un costo por carácter: más o menos USD 0.10–0.30 por libro, generado una sola vez y compartido por todos los usuarios.

### 💵 Costos aproximados de la IA

| Acción                            | Modelo     | Costo aproximado       |
|-----------------------------------|------------|------------------------|
| Una pregunta en «Preguntarle al libro» | Haiku 5.5  | USD 0.0005–0.001       |
| Un resumen a pedido               | Sonnet 5.5 | USD 0.05–0.15          |

Con el tope por defecto de **USD 5 al mes** alcanza para unos 40 resúmenes o miles de preguntas. En **Ajustes → Control de gasto** ves el gasto del mes. Al llegar al tope, la app **bloquea** las llamadas hasta el mes siguiente o hasta que subas el tope.

> El cálculo se hace en tu teléfono a partir de lo que informa la API. Es aproximado; la cifra oficial está en console.anthropic.com → Usage. Por eso conviene poner también el límite de gasto en la consola (paso 4.1).

---

## 7. Notas sobre el contenido

- Los 20 resúmenes son **redacción original**, con como máximo una cita corta por libro.
- En los libros de poder y psicología oscura (*Psicología oscura*, *Las 48 leyes del poder*, *Persuasión y poder*, *Influencia*), cada idea incluye **«Cómo detectarlo y defenderte»**.
- *Psicología oscura* (Steven Turner) y *Persuasión y poder* (Fernando Miralles) tienen menos información pública disponible. Sus resúmenes se basan en los temas centrales que tratan estos libros, así que te sugiero compararlos con tu ejemplar y ajustar lo que haga falta.
- Libros agregados para completar 20: *Meditaciones*, *El poder de los hábitos*, *Los 7 hábitos de la gente altamente efectiva*, *Conversaciones cruciales*, *El hombre más rico de Babilonia*, *Padre rico, padre pobre*, *El valor del miedo* y *Guía de campo para comprender el error humano*.
- No se incluyen *Las 21 leyes irrefutables del liderazgo* ni *Desarrolle el líder que está en usted*.
- Los resúmenes generados por IA llevan la etiqueta **«Generado por IA – verificar datos»**.

**Agregar un resumen a mano:** copia cualquier archivo de `content/`, cámbiale el nombre (el `id` debe coincidir con el nombre del archivo) y edítalo. Ejecuta `npm run check-content` y súbelo a GitHub.

---

## 8. Fase 2: qué ya está preparado

- **Capa de datos separada** (`src/data/repository.ts`): toda la app guarda y lee a través de una sola interfaz. Hoy usa IndexedDB (el teléfono). Para pasar a cuentas de usuario basta con crear `SupabaseRepository` (hay un esqueleto en `src/data/supabaseRepository.example.ts`) y cambiar **una línea** en `src/data/index.ts`.
- **Planes** (`src/plans/plans.ts`): ya existen `free`, `premium` y `pilot` (el tuyo, con todo habilitado), con funciones y límites. Las pantallas preguntan `can('ai_chat')`, etc. Cada libro tiene un campo opcional `tier` (`free`/`premium`).
- **Servidor intermediario** listo: en la Fase 2 se le agrega la verificación del usuario y su plan, y el control de gasto pasa a hacerse también en el servidor.

Pasos sugeridos para la Fase 2: cuentas con Supabase Auth → tablas con seguridad por usuario → pagos con Stripe (o un proveedor que opere en Ecuador) → control de gasto por usuario en el servidor → audio MP3 pregenerado → dominio propio.

---

## 9. Solución de problemas

| Problema | Solución |
|---|---|
| «Función desactivada: todavía no hay una clave…» | Falta `ANTHROPIC_API_KEY` en Vercel, o no hiciste **Redeploy** después de agregarla. |
| «Código de acceso incorrecto» | El código en Ajustes debe ser idéntico a `APP_ACCESS_CODE` (respeta mayúsculas). |
| «La clave de API no es válida» | Crea otra clave en la consola y reemplázala en Vercel → Redeploy. |
| «Sin saldo» o error 429 | Revisa el saldo en console.anthropic.com → Billing. |
| «El modelo … no existe» | En Ajustes toca «Usar modelos recomendados». |
| No aparece «Instalar aplicación» | Usa Chrome (no el navegador de Facebook o Instagram) y la dirección `https://` de Vercel. |
| El audio no suena | Sube el volumen multimedia e instala la voz en español (paso 5). Toca «Probar voz» en Ajustes. |
| Cambié de teléfono | Ajustes → Exportar copia en el viejo; Restaurar copia en el nuevo. |
