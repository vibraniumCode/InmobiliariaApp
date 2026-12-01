const propertySeed = [
  {
    id: 'c-101', title: 'Luz de mañana', type: 'Departamento', operation: 'sale', neighborhood: 'Palermo Soho', address: 'Thames 1480, Palermo', price: 148000, currency: 'USD', beds: 2, baths: 1, area: 74, featured: true, published: true,
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',
    description: 'Un departamento cálido y lleno de luz, con balcón al frente y una distribución práctica para disfrutar cada ambiente. A pocas cuadras de plazas, cafés y transporte.',
  },
  {
    id: 'c-102', title: 'Casa patio', type: 'Casa', operation: 'sale', neighborhood: 'Villa Devoto', address: 'Nueva York 4300, Villa Devoto', price: 285000, currency: 'USD', beds: 3, baths: 2, area: 156, featured: true, published: true,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85',
    description: 'Casa de ambientes generosos alrededor de un patio verde. Tiene cocina comedor, espacio de guardado y una galería ideal para compartir.',
  },
  {
    id: 'c-103', title: 'PH con terraza propia', type: 'PH', operation: 'sale', neighborhood: 'Villa Crespo', address: 'Vera 500, Villa Crespo', price: 198000, currency: 'USD', beds: 2, baths: 2, area: 93, featured: true, published: true,
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85',
    description: 'PH reciclado que conserva detalles originales y suma una terraza privada. Sin expensas y con ambientes bien conectados.',
  },
  {
    id: 'c-104', title: 'Balcón sobre el verde', type: 'Departamento', operation: 'rent', neighborhood: 'Belgrano', address: 'Ciudad de la Paz 2100, Belgrano', price: 820000, currency: 'ARS', beds: 2, baths: 1, area: 68, featured: false, published: true,
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85',
    description: 'Departamento cómodo y recién pintado, con balcón corrido y buena luz durante todo el día. Cerca de subte, comercios y espacios verdes.',
  },
  {
    id: 'c-105', title: 'Casa de fin de semana', type: 'Casa', operation: 'rent', neighborhood: 'San Isidro', address: 'Alsina 950, San Isidro', price: 1450000, currency: 'ARS', beds: 3, baths: 2, area: 185, featured: false, published: true,
    image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1100&q=85',
    description: 'Una casa serena con jardín, galería y pileta. Ideal para quienes buscan aire libre sin alejarse de la ciudad.',
  },
  {
    id: 'c-106', title: 'Espacio para empezar', type: 'Departamento', operation: 'rent', neighborhood: 'Palermo Hollywood', address: 'Humboldt 1700, Palermo', price: 690000, currency: 'ARS', beds: 1, baths: 1, area: 49, featured: false, published: true,
    image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1100&q=85',
    description: 'Ambiente amplio con cocina integrada, rincón de trabajo y un balcón tranquilo. Una opción práctica para vivir cerca de todo.',
  },
];

const keys = {
  properties: 'clave-properties-v1',
  inquiries: 'clave-inquiries-v1',
  favorites: 'clave-favorites-v1',
};
const state = { view: 'explore', operation: 'all', adminTab: 'copilot', activePropertyId: null, selectedInquiryId: null };
const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const safeImage = (value) => typeof value === 'string' && /^https:\/\//i.test(value) ? value : propertySeed[0].image;
const getStored = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value == null ? fallback : value;
  } catch { return fallback; }
};
const getProperties = () => {
  const value = getStored(keys.properties, null);
  return Array.isArray(value) ? value : propertySeed.map((property) => ({ ...property }));
};
const getInquiries = () => {
  const value = getStored(keys.inquiries, []);
  return Array.isArray(value) ? value : [];
};
const getFavorites = () => {
  const value = getStored(keys.favorites, []);
  return Array.isArray(value) ? value : [];
};
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { showToast('No se pudieron guardar los cambios en este navegador.'); return false; }
};
const money = (amount, currency) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(Number(amount) || 0);
const operationLabel = (operation) => operation === 'rent' ? 'Alquiler' : 'Venta';
const currencyFor = (operation) => operation === 'rent' ? 'ARS' : 'USD';
const formatDate = (iso) => iso ? new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${iso}T12:00:00`)) : 'Sin fecha';

function getPriceOptions() {
  const select = $('priceFilter');
  const oldValue = select.value;
  const options = state.operation === 'sale'
    ? [['all', 'Sin límite'], ['USD:100000', 'Hasta USD 100.000'], ['USD:200000', 'Hasta USD 200.000'], ['USD:300000', 'Hasta USD 300.000'], ['USD:500000', 'Hasta USD 500.000']]
    : state.operation === 'rent'
      ? [['all', 'Sin límite'], ['ARS:700000', 'Hasta $700.000'], ['ARS:1000000', 'Hasta $1.000.000'], ['ARS:1500000', 'Hasta $1.500.000'], ['ARS:2000000', 'Hasta $2.000.000']]
      : [['all', 'Sin límite'], ['USD:150000', 'Venta: hasta USD 150.000'], ['USD:250000', 'Venta: hasta USD 250.000'], ['ARS:800000', 'Alquiler: hasta $800.000'], ['ARS:1500000', 'Alquiler: hasta $1.500.000']];
  select.innerHTML = options.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
  if ([...select.options].some((option) => option.value === oldValue)) select.value = oldValue;
}

function renderCards() {
  const properties = getProperties();
  const favorites = getFavorites();
  const location = $('locationFilter').value.trim().toLocaleLowerCase('es-AR');
  const type = $('typeFilter').value;
  const priceValue = $('priceFilter').value;
  const [priceCurrency, maxPrice] = priceValue === 'all' ? ['', null] : priceValue.split(':');
  let visible = properties.filter((property) => property.published !== false);
  if (state.operation !== 'all') visible = visible.filter((property) => property.operation === state.operation);
  if (type !== 'all') visible = visible.filter((property) => property.type === type);
  if (location) visible = visible.filter((property) => `${property.neighborhood} ${property.address} ${property.title}`.toLocaleLowerCase('es-AR').includes(location));
  if (maxPrice) visible = visible.filter((property) => property.currency === priceCurrency && Number(property.price) <= Number(maxPrice));
  if (state.view === 'favorites') visible = visible.filter((property) => favorites.includes(property.id));
  const sort = $('sortFilter').value;
  if (sort === 'price-low') visible.sort((a, b) => a.currency === b.currency ? a.price - b.price : a.currency.localeCompare(b.currency));
  else if (sort === 'price-high') visible.sort((a, b) => a.currency === b.currency ? b.price - a.price : a.currency.localeCompare(b.currency));
  else visible.sort((a, b) => Number(b.featured) - Number(a.featured));
  $('propertyGrid').innerHTML = visible.map((property) => {
    const saved = favorites.includes(property.id);
    return `<article class="property-card">
      <div class="property-image-wrap">
        <img class="property-image" src="${escapeHTML(safeImage(property.image))}" alt="${escapeHTML(property.title)} en ${escapeHTML(property.neighborhood)}" loading="lazy" />
        <div class="property-badges"><span class="badge">${operationLabel(property.operation)}</span>${property.featured ? '<span class="badge featured">Selección clave</span>' : ''}</div>
        <button class="favorite-button ${saved ? 'saved' : ''}" type="button" data-favorite="${escapeHTML(property.id)}" aria-label="${saved ? 'Quitar de favoritos' : 'Guardar en favoritos'}">${saved ? '♥' : '♡'}</button>
      </div>
      <div class="property-body">
        <div class="property-location"><span>⌖ ${escapeHTML(property.neighborhood)}</span><span>${escapeHTML(property.type)}</span></div>
        <button class="property-title" type="button" data-detail="${escapeHTML(property.id)}">${escapeHTML(property.title)}</button>
        <p class="property-address">${escapeHTML(property.address)}</p>
        <div class="property-specs"><span><b>⌂</b> ${Number(property.beds) || 0} amb.</span><span><b>◉</b> ${Number(property.baths) || 0} baños</span><span><b>▱</b> ${Number(property.area) || 0} m²</span></div>
        <div class="property-price-row"><strong class="property-price">${money(property.price, property.currency)}<small>${property.operation === 'rent' ? '/ mes' : ''}</small></strong><button class="detail-link" type="button" data-detail="${escapeHTML(property.id)}">Ver propiedad ↗</button></div>
      </div>
    </article>`;
  }).join('');
  $('resultCount').textContent = `${visible.length} ${visible.length === 1 ? 'propiedad' : 'propiedades'}`;
  $('propertyGrid').hidden = visible.length === 0;
  $('noResults').hidden = visible.length !== 0;
  $('favCount').textContent = String(favorites.length);
  $('listingTitle').textContent = state.view === 'favorites' ? 'Tus propiedades favoritas' : state.operation === 'sale' ? 'Propiedades en venta' : state.operation === 'rent' ? 'Propiedades en alquiler' : 'Propiedades destacadas';
}

function renderAdmin() {
  const properties = getProperties();
  const inquiries = getInquiries();
  const published = properties.filter((property) => property.published !== false).length;
  const visits = inquiries.filter((item) => item.kind === 'visit').length;
  const ownerContacts = inquiries.filter((item) => item.kind === 'owner').length;
  const pending = inquiries.filter((item) => !['Contactado', 'Visita coordinada', 'Cerrado'].includes(item.status)).length;
  $('metricGrid').innerHTML = [
    ['Propiedades publicadas', published, 'Avisos visibles en la búsqueda'],
    ['Por revisar', pending, 'Consultas que esperan un próximo paso'],
    ['Visitas solicitadas', visits, 'Interés concreto en conocer un inmueble'],
    ['Nuevas captaciones', ownerContacts, 'Propietarios que quieren conversar'],
  ].map(([label, value, note]) => `<article class="metric-card"><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`).join('');
  $('inquiryCount').textContent = String(inquiries.length);
  $('copilotPendingCount').textContent = String(pending);
  $('adminTableWrap').classList.toggle('copilot-wrap', state.adminTab === 'copilot');
  if (state.adminTab === 'properties') {
    $('adminTableWrap').innerHTML = properties.length ? `<table class="admin-table"><thead><tr><th>Propiedad</th><th>Operación</th><th>Ubicación</th><th>Precio</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${properties.map((property) => `<tr>
      <td>${escapeHTML(property.title)}<span class="table-sub">${escapeHTML(property.type)} · ${Number(property.area) || 0} m²</span></td>
      <td>${operationLabel(property.operation)}</td><td>${escapeHTML(property.neighborhood)}</td><td>${money(property.price, property.currency)}</td>
      <td><span class="status-pill ${property.published === false ? 'paused' : ''}">${property.published === false ? 'Pausada' : 'Publicada'}</span></td>
      <td><button class="table-action" type="button" data-toggle-property="${escapeHTML(property.id)}">${property.published === false ? 'Publicar' : 'Pausar aviso'}</button></td>
    </tr>`).join('')}</tbody></table>` : '<div class="empty-state">Todavía no cargaste propiedades.</div>';
  } else if (state.adminTab === 'inquiries') {
    const sorted = inquiries.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    $('adminTableWrap').innerHTML = sorted.length ? `<table class="admin-table"><thead><tr><th>Interesado</th><th>Consulta</th><th>Propiedad</th><th>Contacto</th><th>Fecha</th><th>Seguimiento</th></tr></thead><tbody>${sorted.map((item) => `<tr>
      <td>${escapeHTML(item.name)}<span class="table-sub">${escapeHTML(item.kind === 'visit' ? 'Solicita visita' : item.kind === 'owner' ? 'Quiere publicar' : 'Consulta general')}</span></td>
      <td>${item.kind === 'visit' ? 'Visita' : item.kind === 'owner' ? 'Captación' : 'Contacto'}</td><td>${escapeHTML(item.propertyTitle || 'Consulta a la inmobiliaria')}</td>
      <td>${escapeHTML(item.phone)}<span class="table-sub">${escapeHTML(item.email || '')}</span></td><td>${formatDate(String(item.createdAt || '').slice(0,10))}</td>
      <td><select class="lead-status" data-lead-status="${escapeHTML(item.id)}"><option ${item.status === 'Nuevo' ? 'selected' : ''}>Nuevo</option><option ${item.status === 'Listo para enviar' ? 'selected' : ''}>Listo para enviar</option><option ${item.status === 'Contactado' ? 'selected' : ''}>Contactado</option><option ${item.status === 'Visita coordinada' ? 'selected' : ''}>Visita coordinada</option><option ${item.status === 'Cerrado' ? 'selected' : ''}>Cerrado</option></select></td>
    </tr>`).join('')}</tbody></table>` : '<div class="empty-state">Todavía no hay consultas. Cuando alguien escriba desde un aviso, aparecerá acá.</div>';
  } else {
    renderCopilot(inquiries);
  }
}

function inquiryKindLabel(inquiry) {
  if (inquiry.kind === 'visit') return 'Quiere coordinar una visita';
  if (inquiry.kind === 'owner') return 'Quiere publicar una propiedad';
  return 'Consulta de búsqueda';
}

function inquiryPriority(inquiry) {
  if (inquiry.kind === 'visit') return { label: 'Alta', className: 'priority-high' };
  if (inquiry.kind === 'owner') return { label: 'Captación', className: 'priority-owner' };
  return { label: 'Normal', className: 'priority-normal' };
}

function suggestedReply(inquiry) {
  if (inquiry.draftReply) return inquiry.draftReply;
  const firstName = String(inquiry.name || '').trim().split(/\s+/)[0] || 'Hola';
  if (inquiry.kind === 'visit') {
    const property = inquiry.propertyTitle ? ` por ${inquiry.propertyTitle}` : '';
    const date = inquiry.visitDate ? ` Vi que te gustaría visitarla el ${formatDate(inquiry.visitDate)}.` : '';
    return `¡Hola ${firstName}! Gracias por consultar${property}.${date} Estoy revisando disponibilidad para coordinar la visita. ¿Qué horario te queda cómodo?`;
  }
  if (inquiry.kind === 'owner') {
    return `¡Hola ${firstName}! Gracias por pensar en nosotros para tu propiedad. Nos gustaría conocerla y conversar sobre tus objetivos. ¿En qué zona está y cuándo te queda cómodo que hablemos?`;
  }
  return `¡Hola ${firstName}! Gracias por escribirnos. Para acercarte opciones que encajen con lo que buscás, ¿me contás qué zonas, tipo de propiedad y presupuesto tenés en mente?`;
}

function renderCopilot(inquiries = getInquiries()) {
  const sorted = inquiries.slice().sort((a, b) => {
    const aDone = ['Contactado', 'Visita coordinada', 'Cerrado'].includes(a.status) ? 1 : 0;
    const bDone = ['Contactado', 'Visita coordinada', 'Cerrado'].includes(b.status) ? 1 : 0;
    const aVisit = a.kind === 'visit' ? 0 : 1;
    const bVisit = b.kind === 'visit' ? 0 : 1;
    return aDone - bDone || aVisit - bVisit || String(b.createdAt).localeCompare(String(a.createdAt));
  });
  if (!sorted.some((lead) => lead.id === state.selectedInquiryId)) state.selectedInquiryId = sorted[0]?.id || null;
  const selected = sorted.find((lead) => lead.id === state.selectedInquiryId);
  const queue = sorted.map((lead) => {
    const priority = inquiryPriority(lead);
    const pending = !['Contactado', 'Visita coordinada', 'Cerrado'].includes(lead.status);
    return `<button class="inbox-item ${lead.id === state.selectedInquiryId ? 'selected' : ''}" type="button" data-select-inquiry="${escapeHTML(lead.id)}">
      <span class="inbox-item-top"><strong>${escapeHTML(lead.name)}</strong><span class="priority-dot ${priority.className}"></span></span>
      <span class="inbox-item-property">${escapeHTML(lead.propertyTitle || 'Búsqueda / consulta general')}</span>
      <span class="inbox-item-bottom"><span>${pending ? 'Pendiente' : escapeHTML(lead.status)}</span><span>${formatDate(String(lead.createdAt || '').slice(0,10))}</span></span>
    </button>`;
  }).join('');
  const detail = selected ? (() => {
    const priority = inquiryPriority(selected);
    const property = getProperties().find((item) => item.id === selected.propertyId);
    return `<article class="lead-workbench">
      <div class="workbench-header"><div><span class="assistant-eyebrow"><span class="assistant-spark">✳</span> COPILOTO · DEMO</span><h2>${escapeHTML(selected.name)}</h2><p>${escapeHTML(inquiryKindLabel(selected))}</p></div><span class="priority-pill ${priority.className}">${priority.label}</span></div>
      <div class="lead-facts"><div><span>CONTACTO</span><strong>${escapeHTML(selected.phone)}</strong>${selected.email ? `<small>${escapeHTML(selected.email)}</small>` : ''}</div><div><span>RECIBIDO</span><strong>${formatDate(String(selected.createdAt || '').slice(0,10))}</strong></div></div>
      ${selected.propertyTitle ? `<div class="lead-property"><span class="lead-property-icon">⌂</span><span><small>PROPIEDAD CONSULTADA</small><strong>${escapeHTML(selected.propertyTitle)}</strong>${property ? `<small>${escapeHTML(property.neighborhood)} · ${money(property.price, property.currency)}</small>` : ''}</span></div>` : ''}
      <div class="message-block"><span class="message-label">MENSAJE RECIBIDO</span><p>${escapeHTML(selected.message || 'La persona dejó sus datos para que nos comuniquemos.')}</p></div>
      <div class="draft-block"><div class="draft-heading"><div><span class="assistant-spark">✳</span><div><strong>Borrador de respuesta</strong><small>Revisalo y editá antes de aprobar</small></div></div><span class="draft-tag">SUGERENCIA</span></div><textarea id="assistantDraft" data-draft-id="${escapeHTML(selected.id)}" rows="5">${escapeHTML(suggestedReply(selected))}</textarea><p class="demo-disclaimer">Este prototipo usa reglas de ejemplo. No hay IA conectada y no se envía ningún mensaje.</p></div>
      <div class="workbench-actions"><button class="approve-draft-button" type="button" data-approve-draft="${escapeHTML(selected.id)}" ${selected.draftApproved ? 'disabled' : ''}>${selected.draftApproved ? 'Borrador aprobado' : 'Aprobar borrador'}</button>${selected.kind === 'visit' ? `<button class="record-visit-button" type="button" data-record-visit="${escapeHTML(selected.id)}">Registrar visita coordinada</button>` : ''}</div>
      ${selected.draftApproved ? '<p class="approved-note">Aprobado en la demo; el equipo todavía debe enviarlo por su canal habitual.</p>' : ''}
    </article>`;
  })() : '<article class="lead-workbench empty-copilot"><span class="empty-spark">✳</span><h2>Tu bandeja está lista.</h2><p>Las consultas nuevas aparecerán acá con un borrador para revisar.</p><span class="demo-disclaimer">Las consultas de prueba se cargan al abrir la demo por primera vez.</span></article>';
  $('adminTableWrap').innerHTML = `<section class="copilot-shell"><div class="copilot-banner"><div><span class="assistant-eyebrow"><span class="assistant-spark">✳</span> COPILOTO INMOBILIARIO</span><h2>Que ninguna consulta se enfríe.</h2><p>Priorizá interesados y prepará el próximo paso sin perder el control.</p></div><div class="human-control"><span>✓</span><strong>Siempre decidís vos</strong><small>El copiloto sugiere; el equipo aprueba.</small></div></div><div class="copilot-layout"><aside class="inbox-panel"><div class="inbox-heading"><div><span class="section-kicker">BANDEJA DE ENTRADA</span><h3>Consultas</h3></div><span class="inbox-total">${sorted.length}</span></div>${sorted.length ? `<div class="inbox-list">${queue}</div>` : '<div class="inbox-empty">Sin consultas por ahora.</div>'}</aside>${detail}</div></section>`;
}

function setView(view) {
  state.view = view;
  const admin = view === 'admin';
  $('hero').hidden = admin;
  $('listingSection').hidden = admin;
  $('whySection').hidden = admin || view === 'favorites';
  $('ctaBand').hidden = admin;
  $('adminView').hidden = !admin;
  $('exploreNav').classList.toggle('active', view === 'explore');
  $('favoritesNav').classList.toggle('active', view === 'favorites');
  $('adminNav').classList.toggle('active', admin);
  if (admin) renderAdmin(); else renderCards();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function showDialog(html) {
  $('dialogContent').innerHTML = html;
  $('modalBackdrop').hidden = false;
  $('closeDialog').focus();
}
function closeDialog() { $('modalBackdrop').hidden = true; state.activePropertyId = null; }

function showProperty(id) {
  const property = getProperties().find((item) => item.id === id);
  if (!property) return;
  state.activePropertyId = id;
  const today = new Date().toISOString().slice(0,10);
  showDialog(`<img class="detail-image" src="${escapeHTML(safeImage(property.image))}" alt="${escapeHTML(property.title)}" />
    <span class="dialog-kicker">${operationLabel(property.operation)} · ${escapeHTML(property.neighborhood)}</span>
    <h2 id="dialogTitle">${escapeHTML(property.title)}</h2><p class="dialog-copy">${escapeHTML(property.address)}</p>
    <div class="detail-price">${money(property.price,property.currency)} ${property.operation === 'rent' ? '<span class="table-sub">por mes</span>' : ''}</div>
    <div class="detail-specs"><span>${Number(property.beds)||0} ambientes</span><span>${Number(property.baths)||0} baños</span><span>${Number(property.area)||0} m²</span></div>
    <p class="detail-description">${escapeHTML(property.description || 'Consultanos para conocer más detalles de esta propiedad.')}</p>
    <form id="inquiryForm" class="inquiry-form"><input type="hidden" name="kind" value="visit" /><label>Tu nombre<input name="name" autocomplete="name" required minlength="2" placeholder="Nombre y apellido" /></label><label>WhatsApp<input name="phone" type="tel" autocomplete="tel" required placeholder="11 5555 5555" /></label><label class="span-two">¿Cuándo te gustaría visitarla?<input name="visitDate" type="date" min="${today}" /></label><label class="span-two">Mensaje<textarea name="message" rows="2" placeholder="Hola, quisiera coordinar una visita…"></textarea></label><p class="form-error" id="dialogError" hidden></p><button class="form-submit" type="submit">Consultar / pedir una visita</button></form>`);
}

function showContact(kind = 'general') {
  const isOwner = kind === 'owner';
  showDialog(`<span class="dialog-kicker">CLAVE PROPIEDADES</span><h2 id="dialogTitle">${isOwner ? 'Hablemos de tu propiedad' : 'Estamos para ayudarte'}</h2><p class="dialog-copy">${isOwner ? 'Contanos sobre tu propiedad y nos ponemos en contacto para conversar.' : 'Dejanos tus datos y te ayudamos a encontrar lo que estás buscando.'}</p>
    <form id="inquiryForm" class="inquiry-form"><input type="hidden" name="kind" value="${isOwner ? 'owner' : 'general'}" /><label>Tu nombre<input name="name" autocomplete="name" required minlength="2" placeholder="Nombre y apellido" /></label><label>WhatsApp<input name="phone" type="tel" autocomplete="tel" required placeholder="11 5555 5555" /></label><label class="span-two">Email (opcional)<input name="email" type="email" autocomplete="email" placeholder="nombre@email.com" /></label><label class="span-two">Mensaje<textarea name="message" rows="3" placeholder="Contanos cómo podemos ayudarte…"></textarea></label><p class="form-error" id="dialogError" hidden></p><button class="form-submit" type="submit">Enviar consulta</button></form>`);
}

function saveInquiry(form) {
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const phone = String(data.get('phone') || '').trim();
  const email = String(data.get('email') || '').trim();
  const phoneDigits = phone.replace(/\D/g, '');
  const error = $('dialogError');
  if (name.length < 2 || phoneDigits.length < 8) {
    error.textContent = name.length < 2 ? 'Ingresá tu nombre para continuar.' : 'Revisá el número de WhatsApp.';
    error.hidden = false;
    return;
  }
  const kind = String(data.get('kind') || 'general');
  const property = state.activePropertyId ? getProperties().find((item) => item.id === state.activePropertyId) : null;
  const inquiry = {
    id: `lead-${Date.now().toString(36)}`,
    kind,
    name,
    phone,
    email,
    message: String(data.get('message') || '').trim(),
    visitDate: String(data.get('visitDate') || ''),
    propertyId: property?.id || '',
    propertyTitle: property?.title || '',
    status: 'Nuevo',
    createdAt: new Date().toISOString(),
  };
  const inquiries = getInquiries();
  inquiries.push(inquiry);
  if (!save(keys.inquiries, inquiries)) return;
  state.activePropertyId = null;
  showDialog(`<div class="success-mark">✓</div><span class="dialog-kicker">CONSULTA RECIBIDA</span><h2 id="dialogTitle">Gracias, ${escapeHTML(name.split(' ')[0])}.</h2><p class="dialog-copy">La consulta quedó registrada en esta demo. El equipo de Clave puede seguirla desde el panel inmobiliario.</p><div class="dialog-actions"><button type="button" class="form-submit" data-close>Entendido</button></div>`);
}

function showPropertyForm() {
  const today = new Date().toISOString().slice(0,10);
  showDialog(`<span class="dialog-kicker">INVENTARIO</span><h2 id="dialogTitle">Nueva propiedad</h2><p class="dialog-copy">Cargá los datos principales del aviso.</p>
    <form id="propertyForm" class="property-form"><label>Título<input name="title" required minlength="3" placeholder="Ej. Casa con patio" /></label><label>Tipo<select name="type"><option>Departamento</option><option>Casa</option><option>PH</option><option>Local</option></select></label><label>Operación<select name="operation"><option value="sale">Venta</option><option value="rent">Alquiler</option></select></label><label>Precio<input name="price" type="number" min="1" required placeholder="150000" /></label><label>Barrio / localidad<input name="neighborhood" required placeholder="Palermo" /></label><label>Dirección<input name="address" required placeholder="Calle y altura" /></label><label>Ambientes<input name="beds" type="number" min="0" value="2" /></label><label>Baños<input name="baths" type="number" min="0" value="1" /></label><label>Superficie (m²)<input name="area" type="number" min="1" value="60" /></label><label>Foto (URL)<input name="image" type="url" placeholder="https://…" /></label><label class="span-two">Descripción<textarea name="description" rows="3" placeholder="Contá lo más importante de la propiedad…"></textarea></label><p class="form-error" id="propertyError" hidden></p><button class="form-submit" type="submit">Guardar y publicar aviso</button></form>`);
}

function addProperty(form) {
  const data = new FormData(form);
  const operation = String(data.get('operation'));
  const currency = currencyFor(operation);
  const price = Number(data.get('price'));
  const title = String(data.get('title') || '').trim();
  const neighborhood = String(data.get('neighborhood') || '').trim();
  const address = String(data.get('address') || '').trim();
  const error = $('propertyError');
  if (!title || !neighborhood || !address || !Number.isFinite(price) || price <= 0) {
    error.textContent = 'Completá título, ubicación y un precio válido.';
    error.hidden = false;
    return;
  }
  const property = {
    id: `prop-${Date.now().toString(36)}`,
    title,
    type: String(data.get('type')),
    operation,
    neighborhood,
    address,
    price,
    currency,
    beds: Number(data.get('beds')) || 0,
    baths: Number(data.get('baths')) || 0,
    area: Number(data.get('area')) || 0,
    image: safeImage(String(data.get('image') || '')),
    description: String(data.get('description') || '').trim(),
    featured: false,
    published: true,
  };
  const properties = getProperties();
  properties.unshift(property);
  if (!save(keys.properties, properties)) return;
  closeDialog();
  renderAdmin();
  showToast('Aviso publicado en esta demo.');
}

function toggleFavorite(id) {
  const favorites = getFavorites();
  const next = favorites.includes(id) ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
  if (!save(keys.favorites, next)) return;
  renderCards();
}

function setOperation(operation) {
  state.operation = operation;
  document.querySelectorAll('.operation-tab').forEach((button) => button.classList.toggle('active', button.dataset.operation === operation));
  $('priceFilter').value = 'all';
  getPriceOptions();
  renderCards();
}

document.querySelectorAll('.operation-tab').forEach((button) => button.addEventListener('click', () => setOperation(button.dataset.operation)));
$('exploreNav').addEventListener('click', () => setView('explore'));
$('favoritesNav').addEventListener('click', () => setView(state.view === 'favorites' ? 'explore' : 'favorites'));
$('adminNav').addEventListener('click', () => setView(state.view === 'admin' ? 'explore' : 'admin'));
$('searchButton').addEventListener('click', () => { setView('explore'); $('listingSection').scrollIntoView({ behavior: 'smooth' }); });
['locationFilter','typeFilter','priceFilter','sortFilter'].forEach((id) => $(id).addEventListener(id === 'locationFilter' ? 'input' : 'change', renderCards));
$('clearFilters').addEventListener('click', () => { $('locationFilter').value = ''; $('typeFilter').value = 'all'; $('priceFilter').value = 'all'; setOperation('all'); });
$('propertyGrid').addEventListener('click', (event) => {
  const favorite = event.target.closest('[data-favorite]');
  const detail = event.target.closest('[data-detail]');
  if (favorite) toggleFavorite(favorite.dataset.favorite);
  if (detail) showProperty(detail.dataset.detail);
});
$('adminView').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-admin-tab]');
  const toggle = event.target.closest('[data-toggle-property]');
  const selectLead = event.target.closest('[data-select-inquiry]');
  const approveDraft = event.target.closest('[data-approve-draft]');
  const recordVisit = event.target.closest('[data-record-visit]');
  if (tab) {
    state.adminTab = tab.dataset.adminTab;
    document.querySelectorAll('.admin-tab').forEach((button) => button.classList.toggle('active', button === tab));
    renderAdmin();
  }
  if (selectLead) {
    state.selectedInquiryId = selectLead.dataset.selectInquiry;
    renderAdmin();
  }
  if (approveDraft) {
    const inquiries = getInquiries();
    const lead = inquiries.find((item) => item.id === approveDraft.dataset.approveDraft);
    if (lead) {
      lead.draftApproved = true;
      lead.status = 'Listo para enviar';
      lead.draftApprovedAt = new Date().toISOString();
      if (save(keys.inquiries, inquiries)) {
        renderAdmin();
        showToast('Borrador aprobado en la demo; no se envió.');
      }
    }
  }
  if (recordVisit) {
    const inquiries = getInquiries();
    const lead = inquiries.find((item) => item.id === recordVisit.dataset.recordVisit);
    if (lead) {
      lead.status = 'Visita coordinada';
      lead.visitRecordedAt = new Date().toISOString();
      if (save(keys.inquiries, inquiries)) {
        renderAdmin();
        showToast('Seguimiento actualizado en la demo.');
      }
    }
  }
  if (toggle) {
    const properties = getProperties();
    const property = properties.find((item) => item.id === toggle.dataset.toggleProperty);
    if (property) { property.published = property.published === false; save(keys.properties, properties); renderAdmin(); }
  }
});
$('adminView').addEventListener('change', (event) => {
  const select = event.target.closest('[data-lead-status]');
  if (!select) return;
  const inquiries = getInquiries();
  const item = inquiries.find((lead) => lead.id === select.dataset.leadStatus);
  if (item) { item.status = select.value; item.draftApproved = select.value === 'Listo para enviar'; save(keys.inquiries, inquiries); renderAdmin(); showToast('Seguimiento actualizado.'); }
});
$('adminView').addEventListener('input', (event) => {
  const draft = event.target.closest('[data-draft-id]');
  if (!draft) return;
  const inquiries = getInquiries();
  const lead = inquiries.find((item) => item.id === draft.dataset.draftId);
  if (!lead) return;
  lead.draftReply = draft.value;
  if (lead.draftApproved) {
    lead.draftApproved = false;
    lead.status = 'Nuevo';
  }
  save(keys.inquiries, inquiries);
});
$('addPropertyButton').addEventListener('click', showPropertyForm);
$('listPropertyCta').addEventListener('click', () => showContact('owner'));
$('headerContact').addEventListener('click', () => showContact('general'));
$('modalBackdrop').addEventListener('click', (event) => {
  if (event.target === $('modalBackdrop') || event.target.closest('[data-close]')) closeDialog();
});
$('closeDialog').addEventListener('click', closeDialog);
$('modalBackdrop').addEventListener('submit', (event) => {
  if (event.target.id === 'inquiryForm') { event.preventDefault(); saveInquiry(event.target); }
  if (event.target.id === 'propertyForm') { event.preventDefault(); addProperty(event.target); }
});
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !$('modalBackdrop').hidden) closeDialog(); });

if (localStorage.getItem(keys.properties) === null) save(keys.properties, propertySeed);
if (localStorage.getItem(keys.inquiries) === null) {
  const relativeDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const relativeTime = (minutes) => new Date(Date.now() - minutes * 60 * 1000).toISOString();
  save(keys.inquiries, [
    { id: 'demo-lead-1', kind: 'visit', name: 'Sofía Benítez', phone: '11 0000 0001', email: 'sofia.ejemplo@correo.test', message: 'Hola, me interesa la casa. ¿Podemos coordinar una visita para esta semana? También quería consultar si aceptan mascota.', propertyId: 'c-102', propertyTitle: 'Casa patio', visitDate: relativeDate(1), status: 'Nuevo', createdAt: relativeTime(18) },
    { id: 'demo-lead-2', kind: 'general', name: 'Tomás Acosta', phone: '11 0000 0002', email: 'tomas.ejemplo@correo.test', message: 'Busco un departamento de dos ambientes en Belgrano o cerca, con balcón. ¿Tienen algo disponible para alquiler?', propertyId: 'c-104', propertyTitle: 'Balcón sobre el verde', status: 'Nuevo', createdAt: relativeTime(75) },
    { id: 'demo-lead-3', kind: 'owner', name: 'Mariana López', phone: '11 0000 0003', email: 'mariana.ejemplo@correo.test', message: 'Quiero poner en alquiler mi departamento de tres ambientes en Caballito. ¿Cómo trabajan?', status: 'Nuevo', createdAt: relativeTime(210) },
  ]);
}
getPriceOptions();
renderCards();
renderAdmin();
