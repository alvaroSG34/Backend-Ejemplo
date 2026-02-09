// Detect API base: when page is served from Live Server (port 5500)
const API_BASE = (location.hostname === '127.0.0.1' && location.port === '5500') || location.port === '5500' ? 'http://localhost:5000' : '';

const grid = document.getElementById('grid');
const status = document.getElementById('status');
const refreshBtn = document.getElementById('refreshBtn');
const autoRefresh = document.getElementById('autoRefresh');

let timer = null;

async function load() {
  status.textContent = 'Cargando...';
  try {
    const res = await fetch(`${API_BASE}/api/boletas/with-qr`);
    if (!res.ok) throw new Error('Error al obtener boletas');
    const items = await res.json();
    render(items);
    status.textContent = `Mostrando ${items.length} boletas`;
  } catch (err) {
    status.textContent = 'Error: ' + (err.message || err);
    grid.innerHTML = '';
  }
}

function render(items) {
  grid.innerHTML = items
    .map((b) => {
      const name = (b.estudiante && b.estudiante.nombre) || '—';
      const reg = (b.estudiante && b.estudiante.registro) || '';
      const periodo = (b.periodo && b.periodo.nombre) || '';
      const label = `${name} ${reg ? `(${reg})` : ''}`;
      const qr = b.qrCode || '';
      return `
        <div class="card">
          <div style="font-size:14px;font-weight:600">${escapeHtml(label)}</div>
          <div style="font-size:12px;color:#666;margin-bottom:8px">${escapeHtml(periodo)}</div>
          <img src="${qr}" alt="QR" />
        </div>
      `;
    })
    .join('');
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, (m)=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"
  }[m]));
}

refreshBtn.addEventListener('click', load);
autoRefresh.addEventListener('change', () => {
  if (autoRefresh.checked) {
    timer = setInterval(load, 5000);
  } else {
    clearInterval(timer);
    timer = null;
  }
});

// initial
load();
