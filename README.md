# Gym Manager · Demo

Sistema web de gestión para un gimnasio: registro de clientes con firma digital, control de membresías, renovaciones, pausas de suscripción y un dashboard con métricas e ingresos.

> **Aviso:** esta es la **versión demo** de una aplicación que está **en producción para un cliente real**.
> Para proteger al cliente, la marca se reemplazó por una ficticia ("Gym Manager"), se quitó el backend
> y **todos los datos son ficticios**. Se generan al entrar y se guardan solo en el `localStorage` de tu navegador.

**Demo en vivo:** https://TU-DEMO.vercel.app <!-- reemplazar tras el despliegue -->

### Credenciales demo

| Usuario | Contraseña |
|---------|------------|
| `demo`  | `demo123`  |

Ya vienen precargadas en el formulario: solo pulsa **"Entrar a la demo"**.

---

## Funcionalidades

- **Dashboard**: clientes activos, ingresos estimados (con opción de ocultarlos), nuevos clientes del día, alertas de vencimiento, gráfico de ingresos de los últimos 6 meses, distribución por plan y por asesoramiento con trainer, y los últimos movimientos.
- **Clientes**: listado con búsqueda y filtros (tipo de plan, trainer, pago pendiente), edición, eliminación, detalle con la firma digital, "mes actual" de la membresía y envío del comprobante por WhatsApp.
- **Registro de clientes**: formulario con firma digital en canvas, plan diario o interdiario, duración, precio, trainer y peso.
- **Suscripciones**: estados calculados (activa, próxima a vencer o vencida), orden por urgencia y renovación con confirmación de pago.
- **Pausa de membresías**: congela una suscripción de 1 a 14 días. Se reanuda sola, o de forma manual, y extiende la vigencia.
- **Limpieza automática**: los clientes que llevan más de 2 días vencidos se eliminan solos.
- **Modo oscuro** persistente y diseño **responsive** con menú lateral móvil.
- **Solo en la demo**: un banner de aviso y el botón **"Restablecer datos"**, que vuelve a cargar los datos de ejemplo.

## Stack

| Capa | Producción | Demo |
|------|------------|------|
| Framework | Vue 3 (Composition API, `<script setup>`) | Igual |
| Lenguaje | TypeScript | Igual |
| Build | Vite | Igual |
| Router | Vue Router (SPA) | Igual |
| Gráficos | Chart.js + vue-chartjs | Igual |
| Iconos | lucide-vue-next | Igual |
| Base de datos | Firebase Cloud Firestore (tiempo real con `onSnapshot`) | `localStorage` con suscripciones reactivas (`src/demo/storage.ts`) |
| Autenticación | Firebase Authentication | Login local con credenciales demo |
| Datos | Datos reales del gimnasio | Seed ficticio con fechas relativas a hoy (`src/demo/seed.ts`) |
| Hosting | Vercel | Vercel |

La capa de datos de la demo mantiene **exactamente la misma API pública** que los servicios de producción (`clientService`, `subscriptionService`), así que las vistas y los componentes son los mismos de producción.

## Arquitectura de carpetas

```
src/
├── core/
│   ├── ui/              # Componentes base: Button, Card, Dialog, SignaturePad
│   └── utils/date.ts    # Fechas locales sin corrimiento de zona horaria
├── demo/                # Solo en la demo
│   ├── seed.ts          # Generador de datos ficticios (fechas relativas a hoy)
│   ├── storage.ts       # Persistencia en localStorage, suscripciones y resetDemo()
│   └── DemoBanner.vue   # Banner de aviso + "Restablecer datos"
├── domains/             # Organización por dominio
│   ├── auth/            # Login
│   ├── clients/         # Servicio y vistas de clientes (listado, registro)
│   ├── dashboard/       # Métricas y gráficos
│   ├── settings/        # Configuración
│   └── subscriptions/   # Servicio y vista de suscripciones / renovaciones
├── layouts/MainLayout.vue
├── router.ts            # Rutas + guards de autenticación
└── main.ts
```

## Ejecutar en local

Requisitos: Node.js `^20.19.0` o `>=22.12.0`.

```sh
npm install
npm run dev        # servidor de desarrollo
npm run build      # type-check (vue-tsc) + build de producción
npm run preview    # sirve el build localmente
```

No necesita variables de entorno ni servicios externos.

## Despliegue en Vercel

1. Importa el repositorio en [vercel.com/new](https://vercel.com/new).
2. Vercel detecta **Vite** automáticamente (build: `npm run build`, salida: `dist`).
3. No hace falta configurar variables de entorno.
4. `vercel.json` ya incluye el rewrite a `index.html` para que funcionen las rutas de la SPA al recargar.

## Datos de la demo

- Unos 36 clientes ficticios con nombres inventados, teléfonos `000 000 0xx` y firmas generadas.
- Las fechas se calculan en relación al día actual, así que siempre hay clientes nuevos de hoy, membresías por vencer, vencidas y pausadas.
- Si no modificas nada, los datos se regeneran cada día. Si los modificas, se conservan hasta 30 días.
- El botón **"Restablecer datos"** del banner vuelve al estado inicial en cualquier momento.
