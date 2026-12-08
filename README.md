# LIQUIDEX — Plataforma de Subastas de Liquidación Corporativa (MVP Estático)

MVP funcional B2B2C diseñado con estética premium internacional (*StockX / Amazon / eBay*) para liquidación de inventario corporativo, excedentes, devoluciones clasificadas y pallets mayoristas. **100% compatible con GitHub Pages sin `npm install`, sin build y sin servidor externo.**

> **Aviso de Transparencia y Cumplimiento:** Las marcas corporativas exhibidas en el catálogo inicial (Walmart, Amazon, Target, Costco, Best Buy, Home Depot y cadenas regionales) son exclusivamente ejemplos referenciales marcados como **`Demo / Lote de demostración`**. La plataforma no simula integraciones automáticas reales ni acuerdos vigentes con dichas marcas; su modelo operativo funciona bajo acuerdos comerciales y proveedores autorizados.

---

## Despliegue en GitHub Pages en 3 Clics (Sin Instalación)

1. **Sube el contenido descomprimido a un repositorio público de GitHub** (ej. `liquidex-subastas-mvp`) verificando que `index.html` quede directamente en la **raíz** del repositorio.
2. En GitHub, abre **Settings → Pages → Build and deployment → Source: `Deploy from a branch`**.
3. Selecciona la rama **`main`** y la carpeta **`/ (root)`**, haz clic en **Save** y en ~60 segundos tu aplicación estará viva en `https://<tu-usuario>.github.io/liquidex-subastas-mvp/`.

---

## Perfiles Demo Incluidos (Cambio Rápido en Barra Superior)

Usa el selector rápido de perfil en la esquina superior derecha o el botón **Acceso / Verificación** para probar todos los roles al instante:

| Rol | Usuario Demo | Correo Simulado | Ruta Directa | Funciones Clave |
| :--- | :--- | :--- | :--- | :--- |
| **Comprador VIP** | Camila Mendoza (`CMendoza_EC`) | `camila.comprador@liquidex.demo` | `#/comprador` | Pujar en vivo, compra inmediata, alertas de marca, favoritos, checkout sandbox, seguimiento logístico y ranking |
| **Empresa Verificada** | Andina Liquidaciones Corp. | `operaciones@andinacorp.demo` | `#/empresa` | Publicación individual/pallets, **importación masiva CSV con vista previa**, gestión de despachos y llaves API simuladas |
| **Administrador** | Santiago Cevallos (`Admin_Liquidex`) | `admin@liquidex.demo` | `#/admin` | KPIs + gráficos Chart.js, moderación de productos, aprobación KYC, antifraude, disputas/reembolsos y **comisiones dinámicas** |

---

## Cómo Probar las Funciones Clave en una Demostración

* **Tiempo real entre pestañas (`BroadcastChannel API`):** Abre la misma URL en dos pestañas lado a lado, cambia de rol o puja en un lote y observa cómo se sincronizan precios, historiales y notificaciones instantáneamente sin recargar.
* **Sistema Anti-Sniping (+60s en los últimos 30s):** Entra al detalle de cualquier subasta (`#/subasta/prod-01`), haz clic en **"Probar 20s"** junto al temporizador y envía una puja: verás cómo el reloj se extiende automáticamente +60 segundos y registra el evento en el log inmutable.
* **Simulador de Competidores (Bot Pujas):** Haz clic en **"Bot Pujas: OFF"** en la barra superior negra para activar pujas automáticas de otros postores cada 9 segundos.
* **Importación Masiva CSV Real:** Ve a `#/empresa`, descarga `./assets/plantilla-importacion-lotes.csv` o haz clic en **"Cargar CSV de Demostración (3 lotes)"**, revisa la tabla de vista previa y pulsa **"Publicar masivamente"**.
* **Expansión Regional LATAM (Ecuador por defecto):** Cambia el selector de país (`🇪🇨 EC`, `🇨🇴 CO`, `🇲🇽 MX`, `🇵🇪 PE`, `🇨🇱 CL`) e idioma (`ES / EN`) en la barra superior para recalcular moneda, IVA/IGV, costos logísticos y pasarelas locales (PayPhone/Datafast, PSE/Nequi, SPEI/OXXO, Yape/Niubiz, Webpay/Khipu).
* **Restablecer Datos Demo:** Usa el enlace **"Restablecer datos demo"** en la barra superior para restaurar los 20 lotes, temporizadores y pedidos en cualquier momento.

---

## Arquitectura del Proyecto (Rutas Relativas + Hash Routing)

```text
├── index.html                           # Raíz SPA (Tailwind CDN, Chart.js, Lucide Icons)
├── README.md                            # Documentación de despliegue y arquitectura cloud
├── css/styles.css                       # Tokens visuales, animaciones live y modo claro/oscuro
├── assets/
│   ├── favicon.svg                      # Logotipo vectorial
│   ├── plantilla-importacion-lotes.csv  # Plantilla CSV descargable para proveedores
│   └── products/prod-01.svg .. prod-20.svg  # 20 visuales vectoriales de estudio
└── js/
    ├── app.js                           # Hash Router (#/, #/catalogo, #/subasta/:id, #/comprador, #/empresa, #/admin, #/checkout/:id)
    ├── data/seedData.js                 # 13 categorías, 5 condiciones, 20 lotes demo + 1 pendiente, 5 países LATAM
    ├── utils/{formatters.js, i18n.js}   # Divisas, timers, % ahorro, parseador CSV e idioma ES/EN
    ├── services/                        # Capa desacoplada lista para migrar a backend real
    │   ├── storageService.js            # Persistencia localStorage
    │   ├── realtimeService.js           # BroadcastChannel multi-pestaña
    │   ├── auctionEngine.js             # Motor inmutable, 3 modalidades, Anti-Sniping y anti-bots
    │   ├── authService.js               # Login simulado Email/Google/Apple + selector rápido
    │   ├── regionService.js             # Impuestos, FX, comisiones y tarifas de envío LATAM
    │   └── notificationService.js       # Toasts live + Centro in-app + simulación Push/Email
    ├── components/                      # navbar.js, productCard.js, footer.js, modals.js
    └── views/                           # homeView, catalogView, auctionDetailView, buyerView, vendorView, adminView, checkoutView
```

---

## Hoja de Ruta para Escalar a Producción (Sin Reescribir la UI)

La capa `/js/services/` abstrae toda la persistencia, autenticación y sincronización para migrar de manera incremental:

1. **Frontend & SEO:** Portar las vistas a **Next.js (App Router)** conservando Tailwind CSS y los mismos contratos de servicios.
2. **Base de Datos Relacional (PostgreSQL / Supabase):**
   * Reemplazar `storageService.js` por llamadas REST/RPC contra tablas `users`, `companies`, `auctions`, `bids` (append-only con trigger `BEFORE UPDATE OR DELETE RAISE EXCEPTION`), `orders` y `disputes`.
   * Ejecutar `placeBid()` dentro de una transacción con bloqueo de fila (`SELECT ... FOR UPDATE`) para garantizar atomicidad bajo alta concurrencia.
3. **Tiempo Real (WebSockets / Supabase Realtime / Redis Pub/Sub):**
   * Sustituir `realtimeService.js` (`BroadcastChannel`) por canales WebSocket por `auction_id`, y mover `processExpiredAuctions()` a un worker/cron de servidor.
4. **Identidad, KYC y Almacenamiento:**
   * Sustituir `authService.js` por **Supabase Auth / Auth0** (OAuth Google & Apple + SMS OTP con Twilio) y guardar fotografías/manifiestos CSV en **Supabase Storage / AWS S3**.
5. **Pagos Reales y Escrow LATAM:**
   * Integrar **PayPhone / Datafast (Ecuador)**, **Mercado Pago / Stripe Connect** para dispersión automática (*split payment*) de comisiones y retención en garantía (*escrow*) hasta confirmación de entrega logística vía webhooks de Servientrega / DHL / Coordinadora.
