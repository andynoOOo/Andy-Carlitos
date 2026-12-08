import { CATEGORIES, CONDITIONS } from '../data/seedData.js';
import { getState, saveState } from '../services/storageService.js';
import { formatMoney, escapeHtml, parseCSV } from '../utils/formatters.js';
import { showToast, pushNotification } from '../services/notificationService.js';

let csvPreviewRows = [];
let uploadedImgDataUrl = '';

export function renderVendorView(state) {
  const region = state.settings.region;
  const company = state.companies[0];
  const vendorLots = state.auctions.filter(a => a.vendorId === company.id);
  const vendorOrders = state.orders.filter(o => o.vendorId === company.id);
  const sellerFeePct = state.settings.sellerCommissionPct;
  const grossSales = vendorOrders.reduce((s, o) => s + (o.winningBid || 0), 0) + company.revenueUsd;
  const netSales = grossSales * (1 - sellerFeePct / 100);

  return `
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <!-- Corporate Banner -->
      <div class="p-6 rounded-3xl bg-obsidian-950 text-white border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold">✓ KYC Comercial Verificado</span>
            <span class="px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold">Plan ${escapeHtml(company.plan)}</span>
          </div>
          <h1 class="font-display font-bold text-2xl sm:text-3xl">${escapeHtml(company.name)}</h1>
          <p class="text-xs text-zinc-400 mt-1">RUC: ${escapeHtml(company.ruc)} · ${escapeHtml(company.city)} · Comisión vendedor vigente: <strong>${sellerFeePct}%</strong></p>
        </div>
        <div class="grid grid-cols-3 gap-3 text-center">
          <div class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10"><div class="text-lg font-extrabold text-brand-400 tabular-nums">${formatMoney(grossSales, region)}</div><div class="text-[11px] text-zinc-400">Volumen Bruto</div></div>
          <div class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10"><div class="text-lg font-extrabold text-emerald-400 tabular-nums">${formatMoney(netSales, region)}</div><div class="text-[11px] text-zinc-400">Ingreso Neto</div></div>
          <div class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10"><div class="text-lg font-extrabold text-white">${vendorLots.length}</div><div class="text-[11px] text-zinc-400">Lotes Publicados</div></div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Publish Individual or Pallet Form -->
        <div class="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
          <h2 class="font-display font-bold text-lg mb-4">Publicar Producto o Pallet de Liquidación</h2>
          <form id="vendor-publish-form" class="space-y-3.5 text-xs">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold mb-1">Título del producto o lote</label>
                <input name="title" required placeholder="Ej. Pallet 20 Monitores 27&quot; (Lote Demo)" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Marca</label>
                <input name="brand" required placeholder="Ej. Apple, Samsung, DeWalt" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block font-semibold mb-1">Categoría</label>
                <select name="category" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700">
                  ${CATEGORIES.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-semibold mb-1">Condición</label>
                <select name="condition" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700">
                  ${CONDITIONS.map(c => `<option value="${c}">${escapeHtml(c)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-semibold mb-1">Modalidad</label>
                <select name="modality" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700">
                  <option value="tradicional">Tradicional</option>
                  <option value="reserva">Con Precio de Reserva</option>
                  <option value="buy_now">Compra Inmediata (Buy Now)</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div><label class="block font-semibold mb-1">Retail USD</label><input name="retailPrice" type="number" required value="1200" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
              <div><label class="block font-semibold mb-1">Inicial USD</label><input name="startPrice" type="number" required value="450" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
              <div><label class="block font-semibold mb-1">Inc. Mín USD</label><input name="minIncrement" type="number" required value="20" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
              <div><label class="block font-semibold mb-1">Reserva USD</label><input name="reservePrice" type="number" placeholder="Opcional" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
              <div><label class="block font-semibold mb-1">Buy Now USD</label><input name="buyNowPrice" type="number" placeholder="Opcional" class="w-full px-2.5 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label class="block font-semibold mb-1">Duración (horas)</label><input name="durationHours" type="number" value="24" min="1" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
              <div><label class="block font-semibold mb-1">Ubicación</label><input name="location" value="Quito, EC" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
              <div><label class="block font-semibold mb-1">Peso (kg) / Unidades</label><input name="weightKg" type="number" step="0.5" value="5" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" /></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label class="block font-semibold mb-1">URL de Imagen (o sube archivo local)</label>
                <input name="imageUrl" placeholder="./assets/products/prod-04.svg" class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700" />
              </div>
              <div>
                <label class="block font-semibold mb-1">Vista previa local (JPG/PNG/SVG)</label>
                <input id="vendor-img-file" type="file" accept="image/*" class="w-full text-[11px]" />
              </div>
            </div>

            <div>
              <label class="block font-semibold mb-1">Descripción técnica e inventario</label>
              <textarea name="description" rows="2" required placeholder="Detalle del origen del inventario, accesorios incluidos y estado..." class="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700"></textarea>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label class="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input type="checkbox" name="isFeatured" class="accent-brand-500" />
                Publicación Destacada VIP (+${formatMoney(state.settings.featuredFeeUsd, region)})
              </label>
              <button type="submit" class="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs transition">
                Publicar Lote en Vivo
              </button>
            </div>
          </form>
        </div>

        <!-- Bulk CSV Import Module -->
        <div class="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between space-y-4">
          <div>
            <div class="flex items-center justify-between mb-2">
              <h2 class="font-display font-bold text-lg">Importación Masiva CSV</h2>
              <a href="./assets/plantilla-importacion-lotes.csv" download class="text-xs font-bold text-brand-500 hover:underline inline-flex items-center gap-1">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Plantilla CSV
              </a>
            </div>
            <p class="text-xs text-zinc-500 mb-4">Parseo 100% en navegador con vista previa auditable antes de publicar lotes o pallets.</p>

            <div class="p-4 rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 text-center space-y-2.5">
              <input id="csv-file-input" type="file" accept=".csv,text/csv" class="text-xs w-full" />
              <div class="text-[11px] text-zinc-400">o prueba instantáneamente con nuestra plantilla precargada:</div>
              <button id="btn-load-sample-csv" type="button" class="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-obsidian-700 hover:bg-brand-500 hover:text-white text-xs font-bold transition">
                Cargar CSV de Demostración (3 lotes)
              </button>
            </div>

            <div id="csv-preview-container" class="mt-4">
              ${csvPreviewRows.length ? `
                <div class="text-xs font-bold mb-2 text-emerald-600">Vista previa: ${csvPreviewRows.length} filas listas para publicar</div>
                <div class="max-h-48 overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
                  <table class="w-full text-[11px] text-left">
                    <thead class="bg-zinc-100 dark:bg-obsidian-900"><tr><th class="p-2">Título</th><th class="p-2">Marca</th><th class="p-2">Inicial</th><th class="p-2">Mod.</th></tr></thead>
                    <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800">
                      ${csvPreviewRows.map(r => `<tr><td class="p-2 font-semibold">${escapeHtml(r.titulo)}</td><td class="p-2">${escapeHtml(r.marca)}</td><td class="p-2">$${escapeHtml(r.precio_inicial)}</td><td class="p-2">${escapeHtml(r.modalidad)}</td></tr>`).join('')}
                    </tbody>
                  </table>
                </div>
                <button id="btn-publish-csv" class="mt-3 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition">
                  Publicar ${csvPreviewRows.length} lotes masivamente
                </button>
              ` : ''}
            </div>
          </div>

          <!-- ERP API Key Mock -->
          <div class="p-4 rounded-xl bg-zinc-50 dark:bg-obsidian-900 border border-zinc-200 dark:border-zinc-700 text-xs space-y-2">
            <div class="font-bold flex items-center justify-between">
              <span>Integración ERP / API (Simulada)</span>
              <span class="px-2 py-0.5 rounded bg-brand-500/15 text-brand-500 text-[10px]">REST / Webhooks</span>
            </div>
            <div class="font-mono text-[11px] p-2 rounded bg-black/90 text-emerald-400 break-all">API_KEY=${escapeHtml(company.apiKey)}</div>
            <div class="text-[11px] text-zinc-500">Endpoint futuro: <code>POST /api/v1/inventory/lots</code> · Webhook: <code>${escapeHtml(company.webhookUrl)}</code></div>
          </div>
        </div>
      </div>

      <!-- Winners & Shipping Management -->
      <div class="p-6 rounded-2xl bg-white dark:bg-obsidian-800 border border-zinc-200 dark:border-zinc-800">
        <h2 class="font-display font-bold text-lg mb-4">Gestión de Ganadores y Despachos</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="text-zinc-500 border-b border-zinc-200 dark:border-zinc-700">
              <tr><th class="py-2.5 px-3">Pedido</th><th class="py-2.5 px-3">Lote</th><th class="py-2.5 px-3">Monto</th><th class="py-2.5 px-3">Estado</th><th class="py-2.5 px-3">Acción Logística</th></tr>
            </thead>
            <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800">
              ${vendorOrders.map(o => `
                <tr>
                  <td class="py-3 px-3 font-mono font-bold">${escapeHtml(o.id)}</td>
                  <td class="py-3 px-3 font-semibold">${escapeHtml(o.auctionTitle)}</td>
                  <td class="py-3 px-3 font-bold tabular-nums">${formatMoney(o.winningBid, region)}</td>
                  <td class="py-3 px-3"><span class="px-2 py-0.5 rounded bg-brand-500/15 text-brand-500 font-bold uppercase">${escapeHtml(o.status)}</span></td>
                  <td class="py-3 px-3">
                    ${o.status === 'paid' ? `<button data-ship-step="packed" data-oid="${o.id}" class="px-3 py-1 rounded-lg bg-amber-500 text-black font-bold">Marcar Empacado</button>` : ''}
                    ${o.status === 'packed' ? `<button data-ship-step="in_transit" data-oid="${o.id}" class="px-3 py-1 rounded-lg bg-sky-600 text-white font-bold">Despachar (En Tránsito)</button>` : ''}
                    ${o.status === 'in_transit' ? `<button data-ship-step="delivered" data-oid="${o.id}" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">Marcar Entregado</button>` : ''}
                    ${o.status === 'pending_payment' ? `<span class="text-zinc-400">Esperando pago</span>` : ''}
                    ${o.status === 'delivered' ? `<span class="text-emerald-500 font-bold">✓ Completado</span>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function buildAuctionFromInput(data, vendorId) {
  const now = Date.now();
  const startP = Number(data.startPrice || 100);
  const retailP = Number(data.retailPrice || startP * 2);
  const id = `prod-usr-${now}-${Math.floor(Math.random() * 999)}`;
  return {
    id, title: data.title, brand: data.brand || 'Genérico', category: data.category || 'electronica',
    condition: data.condition || 'Nuevo', originCompany: 'Andina Liquidaciones Corp. (Demo)',
    originType: data.originType || 'Liquidación directa', location: data.location || 'Quito, EC',
    image: data.image || './assets/products/prod-04.svg', isDemo: true, demoLabel: 'Demo / Lote de demostración',
    modality: data.modality || 'tradicional', retailPrice: retailP, startPrice: startP, currentPrice: startP,
    minIncrement: Number(data.minIncrement || 15),
    reservePrice: data.modality === 'reserva' ? Number(data.reservePrice || startP * 1.3) : null,
    buyNowPrice: data.modality === 'buy_now' ? Number(data.buyNowPrice || startP * 1.5) : null,
    startTime: now, endTime: now + Number(data.durationHours || 24) * 3600000,
    bids: [], highestBidderId: null, highestBidderAlias: null, status: 'active', winnerId: null,
    isVip: !!data.isFeatured, isFeatured: !!data.isFeatured, views: 1, weightKg: Number(data.weightKg || 3),
    unitsCount: 1, vendorId, description: data.description || 'Lote publicado desde el portal de empresas.',
    createdAt: now, antiSnipingCount: 0,
    inspectionCert: { certId: `CERT-LQ-${Math.floor(100000 + Math.random() * 899999)}`, grade: 'Grado A', inspectedBy: 'Control Proveedor Verificado', inspectedAt: new Date(now).toISOString().split('T')[0], provenanceNote: 'Lote cargado directamente por proveedor verificado.', checklist: ['Inventario verificado', 'Manifiesto digital'], hash: '0x9a2c44f1' },
    priceHistory: [{ label: 'Retail', price: retailP }, { label: 'Inicio', price: startP }],
  };
}

export function bindVendorEvents(rerender) {
  const imgInput = document.getElementById('vendor-img-file');
  if (imgInput) {
    imgInput.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { uploadedImgDataUrl = reader.result; showToast({ title: 'Imagen cargada', message: file.name, type: 'info' }); };
      reader.readAsDataURL(file);
    };
  }

  const form = document.getElementById('vendor-publish-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const st = getState();
      const item = buildAuctionFromInput({
        title: fd.get('title'), brand: fd.get('brand'), category: fd.get('category'), condition: fd.get('condition'),
        modality: fd.get('modality'), retailPrice: fd.get('retailPrice'), startPrice: fd.get('startPrice'),
        minIncrement: fd.get('minIncrement'), reservePrice: fd.get('reservePrice'), buyNowPrice: fd.get('buyNowPrice'),
        durationHours: fd.get('durationHours'), location: fd.get('location'), weightKg: fd.get('weightKg'),
        image: uploadedImgDataUrl || fd.get('imageUrl') || './assets/products/prod-04.svg',
        description: fd.get('description'), isFeatured: fd.get('isFeatured') === 'on',
      }, 'comp-1');
      st.auctions.unshift(item);
      uploadedImgDataUrl = '';
      saveState(st);

      // Trigger brand alerts for matching buyers
      st.users.filter(u => (u.brandAlerts || []).some(b => b.toLowerCase() === item.brand.toLowerCase())).forEach(u => {
        pushNotification({ userId: u.id, type: 'brand_alert', title: `Alerta de Marca: ${item.brand}`, message: `Nuevo lote publicado: ${item.title}`, link: `#/subasta/${item.id}` });
      });

      showToast({ title: 'Lote Publicado', message: `"${item.title}" ya está activo en el catálogo.`, type: 'success' });
      rerender();
    };
  }

  const csvInput = document.getElementById('csv-file-input');
  if (csvInput) {
    csvInput.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        csvPreviewRows = parseCSV(reader.result);
        showToast({ title: 'CSV Parseado', message: `Se detectaron ${csvPreviewRows.length} lotes válidos.`, type: 'info' });
        rerender();
      };
      reader.readAsText(file);
    };
  }

  const sampleBtn = document.getElementById('btn-load-sample-csv');
  if (sampleBtn) {
    sampleBtn.onclick = async () => {
      try {
        const resp = await fetch('./assets/plantilla-importacion-lotes.csv');
        const txt = await resp.text();
        csvPreviewRows = parseCSV(txt);
        showToast({ title: 'CSV Demo Cargado', message: `${csvPreviewRows.length} filas listas en vista previa.`, type: 'info' });
        rerender();
      } catch (err) {
        showToast({ title: 'Error', message: 'No se pudo leer la plantilla CSV.', type: 'error' });
      }
    };
  }

  const pubCsvBtn = document.getElementById('btn-publish-csv');
  if (pubCsvBtn) {
    pubCsvBtn.onclick = () => {
      const st = getState();
      csvPreviewRows.forEach(r => {
        const item = buildAuctionFromInput({
          title: r.titulo, brand: r.marca, category: r.categoria, condition: r.condicion,
          modality: r.modalidad, retailPrice: r.precio_retail, startPrice: r.precio_inicial,
          minIncrement: r.incremento_minimo, reservePrice: r.precio_reserva, buyNowPrice: r.precio_compra_inmediata,
          durationHours: r.duracion_horas, location: r.ubicacion, weightKg: r.peso_kg,
          originType: r.origen_inventario, description: r.descripcion, image: './assets/products/prod-16.svg',
        }, 'comp-1');
        st.auctions.unshift(item);
      });
      const count = csvPreviewRows.length;
      csvPreviewRows = [];
      saveState(st);
      showToast({ title: 'Importación Masiva Completada', message: `Se publicaron ${count} lotes nuevos desde CSV.`, type: 'success' });
      rerender();
    };
  }

  document.querySelectorAll('[data-ship-step]').forEach(btn => {
    btn.onclick = () => {
      const st = getState();
      const ord = st.orders.find(o => o.id === btn.dataset.oid);
      if (!ord) return;
      const step = btn.dataset.shipStep;
      ord.status = step;
      const mapLabel = { packed: 'Empacado', in_transit: 'En tránsito', delivered: 'Entregado' };
      const tl = ord.timeline.find(t => t.step === mapLabel[step]);
      if (tl) { tl.done = true; tl.date = new Date().toLocaleString('es-EC'); }
      if (step === 'in_transit' && !ord.trackingCode) ord.trackingCode = `LQ-EC-${Math.floor(100000 + Math.random() * 899999)}`;
      saveState(st);
      pushNotification({ userId: ord.buyerId, type: 'shipping', title: `Pedido ${ord.id}: ${mapLabel[step]}`, message: `Tu compra cambió de estado a ${mapLabel[step]}.`, link: '#/comprador' });
      rerender();
    };
  });
}
