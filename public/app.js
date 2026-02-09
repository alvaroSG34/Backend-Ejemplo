// Detect API base: when page is served from Live Server (port 5500)
const API_BASE = (location.hostname === '127.0.0.1' && location.port === '5500') || location.port === '5500' ? 'http://localhost:5000' : '';

const qrTokenInput = document.getElementById('qrToken');
const fetchBtn = document.getElementById('fetchBtn');
const result = document.getElementById('result');
const info = document.getElementById('info');
const qrImage = document.getElementById('qrImage');
const waLink = document.getElementById('waLink');

const listBtn = document.getElementById('listBtn');
const listDiv = document.getElementById('list');

fetchBtn.addEventListener('click', async () => {
  const token = qrTokenInput.value.trim();
  if (!token) return alert('Introduce un qr_token');

  try {
    const res = await fetch(`${API_BASE}/api/boletas/${encodeURIComponent(token)}`);
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || res.statusText);
    }
    const data = await res.json();

    // Mostrar información
    info.innerHTML = `
      <p><strong>Estudiante:</strong> ${data.estudiante.nombre} (${data.estudiante.registro})</p>
      <p><strong>Periodo:</strong> ${data.periodo.nombre} (${data.periodo.fechaDesde} → ${data.periodo.fechaHasta})</p>
      <p><strong>Estado:</strong> ${data.estado}</p>
      <p><strong>Materias:</strong></p>
      <ul>${(data.materias || []).map(m => `<li>${m.materia} — Grupo ${m.grupo} — ${m.horario || ''}</li>`).join('')}</ul>
    `;

    // QR image is provided as data URL in "qrCode"
    if (data.qrCode) {
      qrImage.src = data.qrCode;
    } else if (data.whatsappUrl) {
      // fallback: generate QR by using Google Charts API (small usage)
      qrImage.src = `https://chart.googleapis.com/chart?chs=300x300&cht=qr&chl=${encodeURIComponent(data.whatsappUrl)}`;
    }

    waLink.href = data.whatsappUrl || '#';
    waLink.textContent = data.whatsappUrl ? 'Abrir en WhatsApp' : 'No disponible';

    result.classList.remove('hidden');
  } catch (err) {
    alert('Error: ' + (err.message || err));
  }
});

listBtn.addEventListener('click', async () => {
  try {
    listDiv.innerHTML = 'Cargando...';
    const res = await fetch(`${API_BASE}/api/boletas/with-qr`);
    if (!res.ok) throw new Error('Error al obtener boletas');
    const items = await res.json();
    if (!items.length) {
      listDiv.innerHTML = '<p>No hay boletas</p>';
      return;
    }

    listDiv.innerHTML = items
      .map((b) => `
        <div class="boleta-item">
          <h3>${b.estudiante.nombre} (${b.estudiante.registro}) — ${b.periodo.nombre}</h3>
          <p>Estado: ${b.estado} — Fecha: ${new Date(b.fechaRegistro).toLocaleString()}</p>
          <div style="display:flex;gap:12px;align-items:flex-start">
            <img src="${b.qrCode}" width="200" height="200" alt="QR" />
            <div style="min-width:220px">
              <strong>Grupos (materias):</strong>
              <ul>
                ${(b.materias || []).map(m => `<li>${(m.codigo || m.materia)} - ${m.grupo}${m.horario ? ` — ${m.horario}` : ''}</li>`).join('')}
              </ul>
              <p><a href="${b.whatsappUrl}" target="_blank">Abrir WhatsApp</a></p>
            </div>
          </div>
        </div>
      `)
      .join('');
  } catch (err) {
    listDiv.innerHTML = 'Error: ' + (err.message || err);
  }
});
