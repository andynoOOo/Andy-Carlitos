export function renderFooter() {
  return `
    <div class="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
      <div class="md:col-span-2">
        <div class="flex items-center gap-2.5 mb-3">
          <img src="./assets/favicon.svg" alt="LIQUIDEX" class="w-8 h-8 rounded-lg" />
          <span class="font-display font-bold text-lg">LIQUID<span class="text-brand-500">EX</span></span>
        </div>
        <p class="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed max-w-md">
          Plataforma MVP B2B2C de subastas de liquidación corporativa diseñada para Ecuador y expansión LATAM.
          <strong>Aviso legal de transparencia:</strong> todas las marcas exhibidas son ejemplos referenciales en entorno de demostración. La plataforma opera exclusivamente bajo acuerdos comerciales y proveedores autorizados.
        </p>
      </div>
      <div>
        <h4 class="font-bold mb-3 text-xs uppercase tracking-wider text-zinc-400">Navegación</h4>
        <ul class="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
          <li><a href="#/" class="hover:text-brand-500">Inicio</a></li>
          <li><a href="#/catalogo" class="hover:text-brand-500">Catálogo y 13 Categorías</a></li>
          <li><a href="#/comprador" class="hover:text-brand-500">Panel de Comprador</a></li>
          <li><a href="#/empresa" class="hover:text-brand-500">Portal Empresas y CSV</a></li>
          <li><a href="#/admin" class="hover:text-brand-500">Panel de Administración</a></li>
        </ul>
      </div>
      <div>
        <h4 class="font-bold mb-3 text-xs uppercase tracking-wider text-zinc-400">Confianza y Escala</h4>
        <ul class="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
          <li>Motor de pujas inmutable + Anti-Sniping</li>
          <li>Certificados digitales de inspección</li>
          <li>Pagos Sandbox EC / CO / MX / PE / CL</li>
          <li>Sincronización multi-pestaña en vivo</li>
        </ul>
      </div>
    </div>
    <div class="border-t border-zinc-200 dark:border-zinc-800 py-4 text-center text-xs text-zinc-500">
      © 2026 LIQUIDEX MVP — Desplegable 100% estático en GitHub Pages · Datos precargados en modo demostración
    </div>
  `;
}
