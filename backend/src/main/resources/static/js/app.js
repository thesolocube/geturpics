/**
 * EventFace — Premium Application Logic
 * Architecture : Spring Boot (8081) + MinIO (9000) + Worker IA (5001) + PostgreSQL pgvector
 */

// API relative (proxy Nginx sur port 3000 ou Spring Boot sur port 8081)
const API_BASE = "/api/v1";

<<<<<<< HEAD
=======
const TOKEN_STORAGE_KEY = "eventface_token";
const USER_STORAGE_KEY = "eventface_user";

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
// État global réactif
const state = {
  currentTab: 'guest',
  authToken: localStorage.getItem(TOKEN_STORAGE_KEY) || null,
  currentUser: loadStoredUser(),
  adminFilter: 'ALL',
  adminPhotographers: [],
  events: [],
  myEvents: [],
  selectedEvent: null,
  photos: [],
  activeGalleryList: [],
  selectedPhotoIds: new Set(),
  searchResults: null,
  searchId: null,
  guestToken: null,
  photographer: null,
  authMode: 'login',
  faceClusters: [],
  activeFacePhotoIds: null,
  isSearching: false,
  lightboxIndex: 0,
  webcamStream: null,
  photoPollTimer: null
};

<<<<<<< HEAD
function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = (state.currentTab === 'guest' && state.guestToken)
    ? state.guestToken
    : localStorage.getItem('eventface-auth-token');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${API_BASE}${path}`, { ...options, headers });
=======
function authHeaders(extra = {}) {
  return state.authToken
    ? { ...extra, 'Authorization': `Bearer ${state.authToken}` }
    : { ...extra };
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
}

/* ==========================================================================
   1. SYSTÈME DE NOTIFICATIONS TOAST (UI Moderne sans alert())
   ========================================================================== */
function showToast(message, type = 'info', duration = 4500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const iconSvg = {
    success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
  }[type] || '';

  toast.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span class="toast-message">${escapeHtml(message)}</span>
    <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Fermer">✕</button>
  `;

  container.appendChild(toast);

  // Auto-suppression
  if (duration > 0) {
    setTimeout(() => {
      toast.classList.add('toast-fadeout');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }
  return toast;
}

/* ==========================================================================
   2. INITIALISATION AU CHARGEMENT DU DOM
   ========================================================================== */
document.addEventListener('DOMContentLoaded', async () => {
  initTabs();
  checkApiHealth();
<<<<<<< HEAD
  setupPhotographerAuth();
=======
  setupAuthForms();
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
  setupPhotographerForms();
  setupGuestSearch();
  setupDropzone();
  setupKeyboardNavigation();

  // Date du jour par défaut
  const dateInput = document.getElementById('event-date');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

<<<<<<< HEAD
  restorePhotographerSession();
=======
  // Vérification de la session stockée
  if (state.authToken) {
    await refreshCurrentUser();
  }

  // Chargement des événements (invité)
  loadEvents();
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
});

/* ==========================================================================
   3. NAVIGATION PAR ONGLETS
   ========================================================================== */
function initTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      state.currentTab = target;

      const guestView = document.getElementById('guest-view');
      const photographerView = document.getElementById('photographer-view');
      const adminView = document.getElementById('admin-view');

      guestView.style.display = target === 'guest' ? 'block' : 'none';
      photographerView.style.display = target === 'photographer' ? 'block' : 'none';
      if (adminView) {
        adminView.style.display = target === 'admin' ? 'block' : 'none';
      }

      if (target === 'photographer') {
<<<<<<< HEAD
        guestView.style.display = 'none';
        photographerView.style.display = 'block';
        updatePhotographerView();
        if (localStorage.getItem('eventface-auth-token')) loadEvents();
      } else {
        photographerView.style.display = 'none';
        guestView.style.display = 'block';
=======
        renderPhotographerViewState();
      } else if (target === 'admin') {
        renderAdminViewState();
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
      }
    });
  });
}

function switchPortal(target) {
  const tab = document.querySelector(`.nav-tab[data-tab="${target}"]`);
  if (tab) tab.click();
}

function setupPhotographerAuth() {
  const form = document.getElementById('photographer-auth-form');
  const toggle = document.getElementById('photographer-auth-toggle');
  if (!form || !toggle) return;

  toggle.addEventListener('click', () => {
    state.authMode = state.authMode === 'login' ? 'register' : 'login';
    document.getElementById('photographer-auth-description').innerText = state.authMode === 'register'
      ? 'Créez un compte photographe pour gérer vos événements.'
      : 'Connectez-vous pour accéder à vos événements.';
    document.getElementById('photographer-auth-submit').innerText = state.authMode === 'register'
      ? 'Créer mon compte'
      : 'Se connecter';
    toggle.innerText = state.authMode === 'register' ? 'J’ai déjà un compte' : 'Créer un compte';
    document.getElementById('photographer-password').setAttribute('autocomplete',
      state.authMode === 'register' ? 'new-password' : 'current-password');
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = document.getElementById('photographer-auth-submit');
    setButtonLoading(submit, true, 'Connexion...');
    try {
      const response = await fetch(`${API_BASE}/auth/${state.authMode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('photographer-email').value.trim(),
          password: document.getElementById('photographer-password').value
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Erreur (${response.status})`);
      localStorage.setItem('eventface-auth-token', data.token);
      state.photographer = data.photographer;
      updatePhotographerView();
      await loadEvents();
      showToast(state.authMode === 'register' ? 'Compte photographe créé.' : 'Connexion réussie.', 'success');
    } catch (error) {
      showToast(`Authentification impossible : ${error.message}`, 'error');
    } finally {
      setButtonLoading(submit, false, state.authMode === 'register' ? 'Créer mon compte' : 'Se connecter');
    }
  });
}

async function restorePhotographerSession() {
  if (!localStorage.getItem('eventface-auth-token')) {
    updatePhotographerView();
    return;
  }
  try {
    const response = await apiFetch('/auth/me');
    if (!response.ok) throw new Error('Session expirée');
    state.photographer = await response.json();
    updatePhotographerView();
    await loadEvents();
  } catch {
    localStorage.removeItem('eventface-auth-token');
    state.photographer = null;
    updatePhotographerView();
  }
}

function updatePhotographerView() {
  const authenticated = !!localStorage.getItem('eventface-auth-token');
  document.getElementById('photographer-auth-screen').style.display = authenticated ? 'none' : 'block';
  document.getElementById('photographer-dashboard').style.display = authenticated ? 'block' : 'none';
  document.getElementById('photographer-account-email').innerText = state.photographer?.email || '';
}

function logoutPhotographer() {
  localStorage.removeItem('eventface-auth-token');
  state.photographer = null;
  state.events = [];
  state.selectedEvent = null;
  state.photos = [];
  document.getElementById('manage-event-section').style.display = 'none';
  updatePhotographerView();
  showToast('Vous êtes déconnecté.', 'info');
}

async function checkApiHealth() {
  const statusEl = document.getElementById('api-status');
  if (!statusEl) return;

  try {
    const res = await fetch(`${API_BASE}/events/access?code=health-check`, { method: 'GET' });
    if (res.ok || res.status === 404) {
      statusEl.innerHTML = `<span class="status-dot"></span> <span>Backend & IA Connectés</span>`;
      statusEl.className = 'status-badge status-online';
    } else {
      statusEl.innerHTML = `<span class="status-dot status-warn"></span> <span>API HTTP ${res.status}</span>`;
      statusEl.className = 'status-badge status-warning';
    }
  } catch (e) {
    statusEl.innerHTML = `<span class="status-dot status-err"></span> <span>Hors ligne (port 8081)</span>`;
    statusEl.className = 'status-badge status-offline';
  }
}

/* ==========================================================================
   4. ESPACE PHOTOGRAPHE
   ========================================================================== */
function setupPhotographerForms() {
  const form = document.getElementById('create-event-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('event-title');
    const dateInput = document.getElementById('event-date');
    const descInput = document.getElementById('event-description');
    const accessModeInput = document.getElementById('event-client-access-mode');
    const submitBtn = form.querySelector('button[type="submit"]');

    const title = titleInput.value.trim();
    const eventDate = dateInput.value;
    const description = descInput ? descInput.value.trim() : '';

    if (!title || !eventDate) {
      showToast("Veuillez renseigner le titre et la date.", "error");
      return;
    }

    setButtonLoading(submitBtn, true, "Création en cours...");

    try {
      const res = await apiFetch('/events', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          title,
          eventDate,
          description,
          clientAccessMode: accessModeInput.value
        })
      });

      if (res.status === 401 || res.status === 403) {
        const errData = await res.json().catch(() => ({}));
        handleAuthExpired(errData.message || "Accès non autorisé.");
        return;
      }
      if (!res.ok) throw new Error(`Erreur serveur (${res.status})`);
      const newEvent = await res.json();

      showToast(`🎉 Événement "${newEvent.title}" créé ! Code : ${newEvent.accessCode}`, "success", 6000);
      copyToClipboard(newEvent.accessCode, false);

      form.reset();
      dateInput.value = new Date().toISOString().split('T')[0];

      await loadMyEvents();
      await loadEvents();
      selectPhotographerEvent(newEvent.id);
    } catch (err) {
      showToast(`Échec de création : ${err.message}`, "error");
    } finally {
      setButtonLoading(submitBtn, false, `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg> Créer l'événement`);
    }
  });
}

async function loadEvents() {
  if (!localStorage.getItem('eventface-auth-token')) {
    updatePhotographerView();
    return;
  }
  try {
    const res = await apiFetch('/events');
    if (res.status === 401) {
      logoutPhotographer();
      return;
    }
    if (!res.ok) throw new Error(`Erreur serveur (${res.status})`);
    state.events = await res.json();
<<<<<<< HEAD
    renderPhotographerEvents();
=======
    renderGuestRecentEvents();
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
  } catch (err) {
    console.error("Erreur chargement événements:", err);
  }
}

async function loadMyEvents() {
  if (!state.authToken) return;
  try {
    const res = await fetch(`${API_BASE}/events/my`, {
      headers: authHeaders()
    });
    if (res.status === 401 || res.status === 403) {
      const errData = await res.json().catch(() => ({}));
      handleAuthExpired(errData.message || "Session expirée.");
      return;
    }
    if (!res.ok) return;
    state.myEvents = await res.json();
    renderPhotographerEvents();
  } catch (err) {
    console.error("Erreur chargement mes événements:", err);
  }
}

function renderPhotographerEvents() {
  const grid = document.getElementById('photographer-events-grid');
  if (!grid) return;

  if (!state.myEvents || state.myEvents.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-icon">📁</div>
        <h3>Aucun événement pour le moment</h3>
        <p>Créez votre premier événement ci-dessus pour commencer à importer vos clichés.</p>
      </div>`;
    return;
  }

  grid.innerHTML = state.myEvents.map(evt => `
    <div class="event-card">
      <div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem; margin-bottom:0.75rem;">
          <h3 style="font-size:1.15rem; font-weight:700; line-height:1.3;">${escapeHtml(evt.title)}</h3>
          <span class="event-code-badge" title="Cliquer pour copier le code" onclick="copyToClipboard('${evt.accessCode}')">
            🔑 ${evt.accessCode}
          </span>
        </div>
        <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:0.5rem; display:flex; align-items:center; gap:0.4rem;">
          <span>📅</span> ${formatDate(evt.eventDate)}
        </p>
        <p style="color:var(--text-muted); font-size:0.85rem; line-height:1.4;">
          ${escapeHtml(evt.description || 'Aucune description')}
        </p>
      </div>
      <div style="margin-top:1.25rem; display:flex; gap:0.6rem; flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" onclick="selectPhotographerEvent('${evt.id}')">
          📷 Gérer l'album
        </button>
        <button class="btn btn-secondary btn-sm" onclick="openGuestEvent('${evt.accessCode}')">
          👁️ Vue Invité
        </button>
      </div>
    </div>
  `).join('');
}

async function selectPhotographerEvent(eventId) {
  const evt = state.myEvents.find(e => e.id === eventId) || state.events.find(e => e.id === eventId);
  if (!evt) return;

  state.selectedEvent = evt;
  const section = document.getElementById('manage-event-section');
  section.style.display = 'block';

  document.getElementById('manage-event-title').innerText = evt.title;
  document.getElementById('manage-event-code').innerText = evt.accessCode;
  document.getElementById('manage-event-client-access-mode').value = evt.clientAccessMode || 'ALL_PHOTOS';
  state.activeFacePhotoIds = null;
  document.getElementById('clear-face-filter').style.display = 'none';
  document.getElementById('face-clusters-grid').innerHTML = '';

  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  await loadPhotographerPhotos(eventId);
}

async function updateSelectedEventAccessMode(clientAccessMode) {
  if (!state.selectedEvent) return;
  try {
    const response = await apiFetch(`/events/${state.selectedEvent.id}/access-mode`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientAccessMode })
    });
    if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
    state.selectedEvent = await response.json();
    state.events = state.events.map(event => event.id === state.selectedEvent.id ? state.selectedEvent : event);
    renderPhotographerEvents();
    showToast('Mode d’accès client mis à jour.', 'success');
  } catch (error) {
    showToast(`Impossible de modifier l’accès : ${error.message}`, 'error');
    document.getElementById('manage-event-client-access-mode').value =
      state.selectedEvent.clientAccessMode || 'ALL_PHOTOS';
  }
}

async function loadPhotographerPhotos(eventId) {
  if (state.photoPollTimer) {
    clearTimeout(state.photoPollTimer);
    state.photoPollTimer = null;
  }

  const grid = document.getElementById('photographer-photos-grid');
  const countEl = document.getElementById('photographer-photo-count');

  try {
    const res = await apiFetch(`/photos/events/${eventId}`);
    if (!res.ok) throw new Error("Erreur de récupération des photos");
    const photos = await res.json();
    state.photos = photos;

    const processedCount = photos.filter(p => p.status === 'PROCESSED').length;
    const pendingCount = photos.filter(p => p.status === 'PENDING' || p.status === 'UPLOADING').length;

    if (countEl) {
      if (pendingCount > 0) {
        countEl.innerHTML = `<span style="color:#f59e0b;"><span class="spinner" style="width:10px;height:10px;"></span> ${photos.length} photo(s) (${processedCount} prête(s), ${pendingCount} en cours...)</span>`;
      } else {
        countEl.innerText = `${photos.length} photo(s)`;
      }
    }

    renderPhotographerPhotos(state.activeFacePhotoIds
      ? photos.filter(photo => state.activeFacePhotoIds.has(photo.id))
      : photos);

    // Si des photos sont encore en cours de traitement par l'IA, rafraîchir automatiquement dans 2.5 secondes
    if (pendingCount > 0 && state.selectedEvent && state.selectedEvent.id === eventId) {
      state.photoPollTimer = setTimeout(() => {
        loadPhotographerPhotos(eventId);
      }, 2500);
    }
  } catch (err) {
    if (grid) grid.innerHTML = `<p style="color:var(--danger); grid-column:1/-1;">Erreur: ${err.message}</p>`;
  }
}

function renderPhotographerPhotos(photos) {
  const grid = document.getElementById('photographer-photos-grid');
  if (!grid) return;

  if (photos.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1; padding:2rem 1rem;">
        <div class="empty-icon">📷</div>
        <p>Cet album est vide pour l'instant. Glissez-y vos premières photos ci-dessus !</p>
      </div>`;
    return;
  }

  grid.innerHTML = photos.map(p => {
    const isPending = (p.status === 'PENDING' || p.status === 'UPLOADING');
    const statusBadge = isPending
      ? `<span style="font-size:0.75rem; color:#f59e0b; font-weight:600;"><span class="spinner" style="width:10px;height:10px;margin-right:4px;"></span>Traitement IA...</span>`
      : `<span style="font-size:0.75rem; color:#10b981; font-weight:600;">✓ IA Traité</span>`;

    return `
      <div class="photo-item ${isPending ? 'photo-pending' : ''}" onclick="openLightboxDirect('${p.id}')">
        <img class="photo-img" src="${escapeHtml(p.thumbnailUrl || '')}" loading="lazy" alt="Photo"
             onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%231e293b\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'%2394a3b8\\' font-size=\\'12\\'>Non dispo</text></svg>'"/>
        <div class="photo-overlay">
          <div>
            <span class="badge" style="background:rgba(0,0,0,0.7); backdrop-filter:blur(4px);">
              ${p.width ? `${p.width}×${p.height}` : 'En cours'}
            </span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
            ${statusBadge}
            <a href="${escapeHtml(p.originalUrl || '#')}" class="btn btn-secondary btn-sm btn-icon"
               onclick="event.stopPropagation();" title="Télécharger HD" download>
              ⬇
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function loadFaceClusters() {
  if (!state.selectedEvent) return;
  const grid = document.getElementById('face-clusters-grid');
  grid.innerHTML = '<p>Regroupement des visages…</p>';
  try {
    const response = await apiFetch(`/events/${state.selectedEvent.id}/faces/clusters`);
    if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
    state.faceClusters = await response.json();
    if (!state.faceClusters.length) {
      grid.innerHTML = '<p>Aucun visage détecté pour le moment.</p>';
      return;
    }
    grid.innerHTML = state.faceClusters.map(cluster => `
      <article class="event-card" style="cursor:pointer;" onclick="filterPhotographerByFace('${cluster.id}')">
        <img src="${escapeHtml(cluster.representativeThumbnailUrl || '')}" alt="Visage représentatif"
             style="width:100%;height:130px;object-fit:cover;border-radius:.75rem;"
             onerror="this.style.display='none'"/>
        <h3>${escapeHtml(cluster.name || 'Personne détectée')}</h3>
        <p>${cluster.photoCount} photo(s)</p>
        <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();downloadFaceCluster('${cluster.id}')">Télécharger ce groupe</button>
      </article>
    `).join('');
  } catch (error) {
    grid.innerHTML = `<p style="color:var(--danger);">${escapeHtml(error.message)}</p>`;
  }
}

function filterPhotographerByFace(clusterId) {
  const cluster = state.faceClusters.find(item => item.id === clusterId);
  if (!cluster) return;
  state.activeFacePhotoIds = new Set(cluster.photoIds);
  renderPhotographerPhotos(state.photos.filter(photo => state.activeFacePhotoIds.has(photo.id)));
  document.getElementById('clear-face-filter').style.display = 'inline-flex';
}

function clearFaceFilter() {
  state.activeFacePhotoIds = null;
  renderPhotographerPhotos(state.photos);
  document.getElementById('clear-face-filter').style.display = 'none';
}

async function downloadFaceCluster(clusterId) {
  const cluster = state.faceClusters.find(item => item.id === clusterId);
  if (!cluster || !state.selectedEvent) return;
  try {
    const response = await apiFetch(`/photos/events/${state.selectedEvent.id}/download-zip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoIds: cluster.photoIds })
    });
    if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
    triggerBlobDownload(await response.blob(), `personne_${cluster.id}.zip`);
  } catch (error) {
    showToast(`Téléchargement impossible : ${error.message}`, 'error');
  }
}

/* ==========================================================================
   5. TÉLÉVERSEMENT DRAG & DROP & MINIO DIRECT
   ========================================================================== */
function setupDropzone() {
  const dropzone = document.getElementById('photo-dropzone');
  const fileInput = document.getElementById('photo-file-input');
  if (!dropzone || !fileInput) return;

  ['dragenter', 'dragover'].forEach(name => {
    dropzone.addEventListener(name, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(name => {
    dropzone.addEventListener(name, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFilesUpload(files);
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
      handleFilesUpload(fileInput.files);
      fileInput.value = ''; // Reset pour permettre de re-sélectionner
    }
  });
}

async function handleFilesUpload(fileList) {
  if (!state.selectedEvent) {
    showToast("Veuillez d'abord sélectionner ou créer un événement.", "error");
    return;
  }

  // Filtrage robuste : mime-type OU extension d'image
  const files = Array.from(fileList).filter(f => 
    (f.type && f.type.startsWith('image/')) || 
    /\.(jpe?g|png|webp|bmp|gif|heic)$/i.test(f.name)
  );

  if (files.length === 0) {
    showToast("Veuillez sélectionner des images valides (JPEG, PNG).", "error");
    return;
  }

  const progressContainer = document.getElementById('upload-progress-container');
  const progressBar = document.getElementById('upload-progress-bar');
  const progressText = document.getElementById('upload-progress-text');
  progressContainer.style.display = 'block';

  let completed = 0;
  let errors = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    progressText.innerText = `Envoi [${i + 1}/${files.length}] : ${file.name}...`;

    try {
      // 1. Demande d'URL pré-signée PUT
      const urlRes = await apiFetch('/photos/upload-url', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          eventId: state.selectedEvent.id,
          filename: file.name,
          contentType: file.type || 'image/jpeg'
        })
      });

      if (urlRes.status === 401 || urlRes.status === 403) {
        const errData = await urlRes.json().catch(() => ({}));
        handleAuthExpired(errData.message || "Accès non autorisé.");
        return;
      }
      if (!urlRes.ok) throw new Error(`Erreur génération URL (${urlRes.status})`);
      const { photoId, uploadUrl } = await urlRes.json();

      // Ajustement domaine pour Docker si nécessaire
      let directUploadUrl = uploadUrl;
      if (directUploadUrl.includes("http://minio:9000")) {
        directUploadUrl = directUploadUrl.replace("http://minio:9000", `${window.location.protocol}//${window.location.hostname}:9000`);
      }

      // 2. Upload binaire direct vers MinIO
      const putRes = await fetch(directUploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'image/jpeg' },
        body: file
      });

      if (!putRes.ok) throw new Error(`Échec envoi vers MinIO (${putRes.status})`);

      // 3. Confirmation backend (déclenche RabbitMQ -> IA Worker)
<<<<<<< HEAD
      const confirmRes = await apiFetch('/photos/confirm', {
=======
      const confirmRes = await fetch(`${API_BASE}/photos/confirm`, {
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ photoId: photoId })
      });
      if (!confirmRes.ok) throw new Error(`Erreur confirmation (${confirmRes.status})`);

      completed++;
    } catch (err) {
      console.error(`Erreur upload pour ${file.name}:`, err);
      errors++;
    }

    const percent = Math.round(((i + 1) / files.length) * 100);
    progressBar.style.width = `${percent}%`;
  }

  if (errors > 0) {
    showToast(`⚠️ ${completed} photo(s) envoyée(s), ${errors} erreur(s).`, "error");
  } else {
    showToast(`✅ ${completed}/${files.length} photo(s) envoyée(s) ! Traitement IA en arrière-plan...`, "success", 5000);
  }

  progressText.innerText = `✅ Envoi terminé (${completed}/${files.length}). Traitement par l'IA...`;
  setTimeout(() => {
    progressContainer.style.display = 'none';
    progressBar.style.width = '0%';
  }, 4000);

  // Recharger immédiatement la galerie du photographe
  await loadPhotographerPhotos(state.selectedEvent.id);
}

/* ==========================================================================
   6. ESPACE INVITÉ
   ========================================================================== */
function setupGuestSearch() {
  const codeForm = document.getElementById('guest-code-form');
  if (!codeForm) return;

  codeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('guest-code-input');
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    await openGuestEvent(code);
  });
}

function renderGuestRecentEvents() {
  const container = document.getElementById('guest-recent-events');
  if (!container) return;

  if (!state.events || state.events.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:0.6rem; text-align:center;">
      Ou rejoignez un événement récent :
    </p>
    <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.5rem;">
      ${state.events.slice(0, 6).map(e => `
        <button type="button" class="btn btn-secondary btn-sm" onclick="openGuestEvent('${e.accessCode}')">
          ${escapeHtml(e.title)} <span style="font-family:monospace; color:var(--accent-primary); font-weight:700;">(${e.accessCode})</span>
        </button>
      `).join('')}
    </div>
  `;
}

async function openGuestEvent(accessCode) {
  try {
    const res = await fetch(`${API_BASE}/events/access?code=${encodeURIComponent(accessCode)}`);
    if (!res.ok) {
      showToast("Code d'accès introuvable ou incorrect.", "error");
      return;
    }

    const eventData = await res.json();
    state.selectedEvent = eventData;
    state.searchResults = null;
    state.searchId = null;
    state.guestToken = eventData.guestToken;
    state.photos = [];
    state.activeGalleryList = [];
    state.selectedPhotoIds.clear();
    updateSelectionBar();
    document.getElementById('search-filter-banner').style.display = 'none';

    // Basculer sur l'onglet invité
    const guestTab = document.querySelector('.nav-tab[data-tab="guest"]');
    if (guestTab && !guestTab.classList.contains('active')) {
      guestTab.click();
    }

    document.getElementById('guest-welcome-screen').style.display = 'none';
    document.getElementById('guest-gallery-screen').style.display = 'block';

    document.getElementById('guest-event-title').innerText = eventData.title;
    document.getElementById('guest-event-date').innerText = formatDate(eventData.eventDate);
    document.getElementById('guest-event-code').innerText = eventData.accessCode;

    const selfOnly = eventData.clientAccessMode === 'SELF_ONLY';
    document.getElementById('guest-download-all').style.display = selfOnly ? 'none' : '';
    document.getElementById('guest-selfie-required').style.display = selfOnly ? 'block' : 'none';
    if (selfOnly) {
      document.getElementById('guest-photos-grid').innerHTML = '';
      document.getElementById('guest-photo-counter').innerText = 'Selfie obligatoire';
      window.setTimeout(openSelfieModal, 100);
    } else {
      await loadGuestGallery(eventData.id);
    }
    showToast(`Bienvenue dans "${eventData.title}" !`, "info");
  } catch (err) {
    showToast("Erreur de connexion : " + err.message, "error");
  }
}

async function loadGuestGallery(eventId) {
  const grid = document.getElementById('guest-photos-grid');
  if (grid) {
    grid.innerHTML = `
      <div class="skeleton-item"></div>
      <div class="skeleton-item"></div>
      <div class="skeleton-item"></div>
      <div class="skeleton-item"></div>`;
  }

  try {
    const res = await apiFetch(`/photos/events/${eventId}`);
    if (!res.ok) throw new Error("Impossible de charger la galerie");
    const allPhotos = await res.json();
    
    // Pour les invités, n'afficher que les photos prêtes (PROCESSED)
    state.photos = allPhotos.filter(p => p.status === 'PROCESSED');
    state.activeGalleryList = state.photos;
    state.selectedPhotoIds.clear();
    updateSelectionBar();
    renderGuestGallery(state.photos);
  } catch (err) {
    if (grid) grid.innerHTML = `<p style="color:var(--danger); grid-column:1/-1;">Erreur: ${err.message}</p>`;
  }
}

function renderGuestGallery(photos, isSearchResult = false) {
  const grid = document.getElementById('guest-photos-grid');
  const counter = document.getElementById('guest-photo-counter');
  if (counter) counter.innerText = `${photos.length} photo(s)`;

  if (!grid) return;

  if (photos.length === 0) {
    if (isSearchResult) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-icon">🔍</div>
          <h3>Aucune photo trouvée avec ce visage</h3>
          <p>Essayez avec un autre selfie sous un meilleur angle ou réduisez la sensibilité avec le curseur.</p>
          ${state.selectedEvent?.clientAccessMode !== 'SELF_ONLY'
            ? '<button class="btn btn-secondary" style="margin-top:1rem;" onclick="resetGuestSearch()">Voir tout l’album</button>'
            : '<button class="btn btn-secondary" style="margin-top:1rem;" onclick="openSelfieModal()">Réessayer avec un autre selfie</button>'}
        </div>
      `;
    } else {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-icon">📷</div>
          <h3>Aucune photo prête pour l'instant</h3>
          <p>Le photographe ajoute actuellement des photos ou elles sont en cours de traitement par l'IA.</p>
        </div>
      `;
    }
    return;
  }

  grid.innerHTML = photos.map((p, idx) => {
    const photoId = p.photoId || p.id;
    const isSelected = state.selectedPhotoIds.has(photoId);
    const matchBadge = p.similarity 
      ? `<span class="photo-match-badge">🎯 ${Math.round(p.similarity)}% match</span>` 
      : '';

    return `
      <div class="photo-item" onclick="openLightboxIndex(${idx})">
        <img class="photo-img" src="${escapeHtml(p.thumbnailUrl || '')}" loading="lazy" alt="Photo"
             onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%231e293b\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'%2394a3b8\\' font-size=\\'12\\'>Non dispo</text></svg>'"/>
        ${matchBadge}
        <div class="photo-overlay">
          <input type="checkbox" class="photo-checkbox" ${isSelected ? 'checked' : ''} 
                 onclick="togglePhotoSelection('${photoId}', event)" title="Sélectionner"/>
          <div style="display:flex; justify-content:flex-end;">
            <a href="${escapeHtml(p.originalUrl || '#')}" class="btn btn-secondary btn-sm btn-icon"
               onclick="event.stopPropagation();" title="Télécharger HD" download>
              ⬇
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function exitGuestEvent() {
  document.getElementById('guest-welcome-screen').style.display = 'block';
  document.getElementById('guest-gallery-screen').style.display = 'none';
  state.selectedEvent = null;
  state.photos = [];
  state.searchResults = null;
  state.searchId = null;
  state.guestToken = null;
  state.selectedPhotoIds.clear();
  updateSelectionBar();
}

function resetGuestSearch() {
  if (state.selectedEvent?.clientAccessMode === 'SELF_ONLY') {
    showToast('La recherche par selfie est obligatoire pour cet événement.', 'info');
    return;
  }
  state.searchResults = null;
  state.searchId = null;
  state.activeGalleryList = state.photos;
  const banner = document.getElementById('search-filter-banner');
  if (banner) banner.style.display = 'none';
  renderGuestGallery(state.photos);
  showToast("Affichage de toutes les photos.", "info");
}

/* ==========================================================================
   7. RECHERCHE BIOMÉTRIQUE PAR SELFIE (MODULE IA)
   ========================================================================== */
function openSelfieModal() {
  const modal = document.getElementById('selfie-modal');
  if (!modal) return;
  modal.style.display = 'flex';
  switchSelfieMode('upload');
}

function closeSelfieModal() {
  stopWebcam();
  const modal = document.getElementById('selfie-modal');
  if (modal) modal.style.display = 'none';
}

function switchSelfieMode(mode) {
  const uploadPane = document.getElementById('selfie-upload-pane');
  const cameraPane = document.getElementById('selfie-camera-pane');
  const tabs = document.querySelectorAll('.selfie-mode-tab');

  if (uploadPane) uploadPane.style.display = (mode === 'upload') ? 'block' : 'none';
  if (cameraPane) cameraPane.style.display = (mode === 'camera') ? 'block' : 'none';

  tabs.forEach((tab, i) => {
    if ((mode === 'upload' && i === 0) || (mode === 'camera' && i === 1)) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  if (mode === 'camera') {
    startWebcam();
  } else {
    stopWebcam();
  }
}

async function startWebcam() {
  const video = document.getElementById('webcam-video');
  if (!video) return;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 } }
    });
    state.webcamStream = stream;
    video.srcObject = stream;
    await video.play();
  } catch (err) {
    showToast("Impossible d'accéder à la webcam : " + err.message, "error");
    switchSelfieMode('upload');
  }
}

function stopWebcam() {
  if (state.webcamStream) {
    state.webcamStream.getTracks().forEach(track => track.stop());
    state.webcamStream = null;
  }
}

function captureWebcamPhoto() {
  const video = document.getElementById('webcam-video');
  if (!video) return;

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob(blob => {
    if (blob) executeSelfieSearch(blob);
  }, 'image/jpeg', 0.90);
}

function handleSelfieFileSelected(input) {
  if (input.files && input.files[0]) {
    executeSelfieSearch(input.files[0]);
    input.value = ''; // Permet de re-sélectionner
  }
}

/**
 * Redimensionne une image côté client pour éviter tout dépassement de taille et accélérer l'IA
 */
async function optimizeSelfieImage(fileOrBlob, maxDim = 1200) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(fileOrBlob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => {
        resolve(blob || fileOrBlob);
      }, 'image/jpeg', 0.88);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(fileOrBlob);
    };
    img.src = url;
  });
}

async function executeSelfieSearch(fileOrBlob) {
  if (!state.selectedEvent) {
    showToast("Veuillez d'abord rejoindre un événement.", "error");
    return;
  }

  const thresholdInput = document.getElementById('selfie-threshold');
  const threshold = thresholdInput ? thresholdInput.value : "0.45";

  const scanningOverlay = document.getElementById('selfie-scanning-overlay');
  if (scanningOverlay) scanningOverlay.style.display = 'flex';

  try {
    // Optimisation automatique de l'image (max 1200px)
    const optimizedBlob = await optimizeSelfieImage(fileOrBlob);

    const formData = new FormData();
    formData.append('selfie', optimizedBlob, 'selfie.jpg');
    formData.append('threshold', threshold);

    const res = await apiFetch(`/photos/events/${state.selectedEvent.id}/search-by-selfie`, {
      method: 'POST',
      body: formData
    });

    if (scanningOverlay) scanningOverlay.style.display = 'none';
    closeSelfieModal();

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = errData.message || "Aucun visage détecté sur cette photo. Essayez avec un selfie plus net et bien éclairé.";
      showToast(`🔍 ${msg}`, "error", 6000);
      return;
    }

    const matches = await res.json();
    state.searchId = res.headers.get('X-Guest-Search-Id');
    state.searchResults = matches;
    state.activeGalleryList = matches;

    const banner = document.getElementById('search-filter-banner');
    const textEl = document.getElementById('search-matches-text');

    if (banner) banner.style.display = 'flex';
    if (textEl) {
      textEl.innerText = matches.length > 0
        ? `✨ ${matches.length} photo(s) trouvée(s) où vous apparaissez !`
        : `🔍 Aucune correspondance trouvée avec ce visage`;
    }

    renderGuestGallery(matches, true);

    if (matches.length > 0) {
      showToast(`🎯 L'IA a trouvé ${matches.length} photo(s) correspondante(s) !`, "success");
    } else {
      showToast(`Aucune photo trouvée. Essayez de réduire le seuil de sensibilité ou avec un autre selfie.`, "info", 6000);
    }
  } catch (err) {
    if (scanningOverlay) scanningOverlay.style.display = 'none';
    showToast("Erreur lors de la recherche : " + err.message, "error");
  }
}

/* ==========================================================================
   8. SÉLECTION ET TÉLÉCHARGEMENT GROUPÉ (ZIP)
   ========================================================================== */
function togglePhotoSelection(photoId, event) {
  event.stopPropagation();
  if (state.selectedPhotoIds.has(photoId)) {
    state.selectedPhotoIds.delete(photoId);
  } else {
    state.selectedPhotoIds.add(photoId);
  }
  updateSelectionBar();
}

function selectAllPhotos() {
  state.activeGalleryList.forEach(p => {
    const id = p.photoId || p.id;
    state.selectedPhotoIds.add(id);
  });
  updateSelectionBar();
  renderGuestGallery(state.activeGalleryList, !!state.searchResults);
}

function clearSelection() {
  state.selectedPhotoIds.clear();
  updateSelectionBar();
  renderGuestGallery(state.activeGalleryList, !!state.searchResults);
}

function updateSelectionBar() {
  const bar = document.getElementById('selection-action-bar');
  const countEl = document.getElementById('selected-count-label');
  const count = state.selectedPhotoIds.size;

  if (countEl) countEl.innerText = `${count} sélectionnée(s)`;
  if (bar) {
    bar.style.display = count > 0 ? 'flex' : 'none';
  }
}

async function downloadSelectedZip() {
  if (!state.selectedEvent || state.selectedPhotoIds.size === 0) return;

  const btn = document.getElementById('btn-download-selected');
  setButtonLoading(btn, true, "Préparation du ZIP...");

  try {
    const res = await apiFetch(`/photos/events/${state.selectedEvent.id}/download-zip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        photoIds: Array.from(state.selectedPhotoIds),
        searchId: state.searchId
      })
    });

    if (!res.ok) throw new Error("Erreur génération ZIP");

    const blob = await res.blob();
    triggerBlobDownload(blob, `selection_${state.selectedEvent.accessCode}.zip`);
    showToast("Archive ZIP téléchargée !", "success");
  } catch (err) {
    showToast("Erreur de téléchargement : " + err.message, "error");
  } finally {
    setButtonLoading(btn, false, `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> Télécharger la sélection`);
  }
}

function downloadAllZip() {
  if (!state.selectedEvent) return;
  if (state.selectedEvent.clientAccessMode === 'SELF_ONLY') {
    showToast('La recherche par selfie est obligatoire pour cet événement.', 'info');
    return;
  }
  showToast("Préparation de l'archive complète...", "info");
  apiFetch(`/photos/events/${state.selectedEvent.id}/download-zip`)
    .then(async response => {
      if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
      triggerBlobDownload(await response.blob(), `album_${state.selectedEvent.accessCode}.zip`);
    })
    .catch(error => showToast(`Téléchargement impossible : ${error.message}`, 'error'));
}

function triggerBlobDownload(blob, filename) {
  const downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);
}

/* ==========================================================================
   9. VISIONNEUSE PLEIN ÉCRAN (LIGHTBOX HD)
   ========================================================================== */
function openLightboxIndex(index) {
  if (!state.activeGalleryList || index < 0 || index >= state.activeGalleryList.length) return;
  state.lightboxIndex = index;
  const photo = state.activeGalleryList[index];
  const photoId = photo.photoId || photo.id;

  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-image');
  const downloadBtn = document.getElementById('lightbox-download-btn');

  if (img) img.src = photo.originalUrl || `${API_BASE}/photos/${photoId}/view`;
  if (downloadBtn) downloadBtn.href = photo.originalUrl || `${API_BASE}/photos/${photoId}/download`;
  if (modal) modal.style.display = 'flex';
}

function openLightboxDirect(photoId) {
  const photo = state.photos.find(item => item.id === photoId);
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-image');
  const downloadBtn = document.getElementById('lightbox-download-btn');

  if (img) img.src = photo?.originalUrl || `${API_BASE}/photos/${photoId}/view`;
  if (downloadBtn) downloadBtn.href = photo?.originalUrl || `${API_BASE}/photos/${photoId}/download`;
  if (modal) modal.style.display = 'flex';
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (modal) modal.style.display = 'none';
}

function lightboxNav(direction) {
  if (!state.activeGalleryList || state.activeGalleryList.length === 0) return;
  let newIndex = state.lightboxIndex + direction;
  if (newIndex < 0) newIndex = state.activeGalleryList.length - 1;
  if (newIndex >= state.activeGalleryList.length) newIndex = 0;
  openLightboxIndex(newIndex);
}

function setupKeyboardNavigation() {
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox-modal');
    if (lb && lb.style.display === 'flex') {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxNav(-1);
      if (e.key === 'ArrowRight') lightboxNav(1);
      return;
    }

    const sm = document.getElementById('selfie-modal');
    if (sm && sm.style.display === 'flex' && e.key === 'Escape') {
      closeSelfieModal();
    }
  });
}

/* ==========================================================================
   10. UTILITAIRES DIVERS
   ========================================================================== */
function copyToClipboard(text, notify = true) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text);
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  if (notify) {
    showToast(`Code "${text}" copié dans le presse-papier !`, "success", 2500);
  }
}

function setButtonLoading(button, isLoading, text) {
  if (!button) return;
  if (isLoading) {
    button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="spinner"></span> ${text || 'Chargement...'}`;
  } else {
    button.disabled = false;
    button.innerHTML = text || button.dataset.originalHtml || 'Valider';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[m]);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}


/* ==========================================================================
   11. AUTHENTIFICATION & ESPACE ADMIN
   ========================================================================== */
function saveAuthSession(token, user) {
  state.authToken = token;
  state.currentUser = user;
  if (token && user) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

async function refreshCurrentUser() {
  if (!state.authToken) return;
  try {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
    if (!res.ok) {
      saveAuthSession(null, null);
      return;
    }
    const user = await res.json();
    saveAuthSession(state.authToken, user);
  } catch {
    // Ignore transient network errors
  }
}

function logout() {
  saveAuthSession(null, null);
  state.myEvents = [];
  state.selectedEvent = null;
  const manageSection = document.getElementById('manage-event-section');
  if (manageSection) manageSection.style.display = 'none';
  showToast("Vous avez été déconnecté.", "info");
  renderPhotographerViewState();
  renderAdminViewState();
}

function handleAuthExpired(message) {
  saveAuthSession(null, null);
  showToast(message || "Session expirée ou accès révoqué.", "error", 6000);
  renderPhotographerViewState();
  renderAdminViewState();
}

function switchPhotographerAuthMode(mode) {
  const loginForm = document.getElementById('photographer-login-form');
  const registerForm = document.getElementById('photographer-register-form');
  const loginTab = document.getElementById('auth-tab-login');
  const registerTab = document.getElementById('auth-tab-register');
  const statusBanner = document.getElementById('photographer-auth-status');

  if (statusBanner) statusBanner.style.display = 'none';

  if (mode === 'register') {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    loginTab.classList.remove('active');
    registerTab.classList.add('active');
  } else {
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    registerTab.classList.remove('active');
    loginTab.classList.add('active');
  }
}

function showAuthBanner(elementId, message, type = 'warning') {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.className = `auth-status-banner auth-status-${type}`;
  el.textContent = message;
  el.style.display = 'block';
}

function setupAuthForms() {
  const loginForm = document.getElementById('photographer-login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const btn = loginForm.querySelector('button[type="submit"]');
      setButtonLoading(btn, true, "Connexion...");

      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showAuthBanner('photographer-auth-status', data.message || "Échec de connexion.", res.status === 403 ? 'warning' : 'error');
          return;
        }
        saveAuthSession(data.token, data.user);
        loginForm.reset();
        const banner = document.getElementById('photographer-auth-status');
        if (banner) banner.style.display = 'none';
        showToast("Connexion réussie !", "success");
        renderPhotographerViewState();
      } catch (err) {
        showAuthBanner('photographer-auth-status', "Erreur réseau lors de la connexion.", 'error');
      } finally {
        setButtonLoading(btn, false, "Se connecter");
      }
    });
  }

  const registerForm = document.getElementById('photographer-register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('register-fullname').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      const btn = registerForm.querySelector('button[type="submit"]');
      setButtonLoading(btn, true, "Envoi en cours...");

      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName, email, password })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showAuthBanner('photographer-auth-status', data.message || "Erreur lors de l'inscription.", 'error');
          return;
        }
        registerForm.reset();
        showAuthBanner('photographer-auth-status', data.message || "Demande envoyée ! En attente de validation par un administrateur.", 'success');
        showToast("Demande d'accès envoyée !", "success");
      } catch (err) {
        showAuthBanner('photographer-auth-status', "Erreur réseau lors de l'inscription.", 'error');
      } finally {
        setButtonLoading(btn, false, "Envoyer la demande d'accès");
      }
    });
  }

  const adminLoginForm = document.getElementById('admin-login-form');
  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('admin-login-email').value.trim();
      const password = document.getElementById('admin-login-password').value;
      const btn = adminLoginForm.querySelector('button[type="submit"]');
      setButtonLoading(btn, true, "Connexion...");

      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showAuthBanner('admin-auth-status', data.message || "Identifiants invalides.", 'error');
          return;
        }
        if (!data.user || data.user.role !== 'ROLE_ADMIN') {
          showAuthBanner('admin-auth-status', "Ce compte n'a pas les droits administrateur.", 'error');
          return;
        }
        saveAuthSession(data.token, data.user);
        adminLoginForm.reset();
        const banner = document.getElementById('admin-auth-status');
        if (banner) banner.style.display = 'none';
        showToast("Connecté à l'espace administrateur.", "success");
        renderAdminViewState();
      } catch (err) {
        showAuthBanner('admin-auth-status', "Erreur réseau lors de la connexion.", 'error');
      } finally {
        setButtonLoading(btn, false, "Connexion Admin");
      }
    });
  }
}

function renderPhotographerViewState() {
  const authSection = document.getElementById('photographer-auth-section');
  const dashboard = document.getElementById('photographer-dashboard');
  if (!authSection || !dashboard) return;

  const user = state.currentUser;
  const isApproved = user && state.authToken && user.status === 'APPROVED';

  if (isApproved) {
    authSection.style.display = 'none';
    dashboard.style.display = 'block';
    const nameEl = document.getElementById('photographer-user-name');
    const emailEl = document.getElementById('photographer-user-email');
    if (nameEl) nameEl.textContent = user.fullName || 'Photographe';
    if (emailEl) emailEl.textContent = user.email || '';
    loadMyEvents();
  } else {
    dashboard.style.display = 'none';
    authSection.style.display = 'block';
  }
}

function renderAdminViewState() {
  const authSection = document.getElementById('admin-auth-section');
  const dashboard = document.getElementById('admin-dashboard');
  if (!authSection || !dashboard) return;

  const user = state.currentUser;
  const isAdmin = user && state.authToken && user.role === 'ROLE_ADMIN';

  if (isAdmin) {
    authSection.style.display = 'none';
    dashboard.style.display = 'block';
    const emailEl = document.getElementById('admin-user-email');
    if (emailEl) emailEl.textContent = user.email || '';
    loadAdminData();
  } else {
    dashboard.style.display = 'none';
    authSection.style.display = 'block';
    if (user && state.authToken && user.role !== 'ROLE_ADMIN') {
      showAuthBanner('admin-auth-status', `Connecté en tant que ${user.email}. Veuillez vous connecter avec un compte administrateur.`, 'warning');
    }
  }
}

async function loadAdminData() {
  if (!state.authToken) return;
  try {
    const [statsRes, listRes] = await Promise.all([
      fetch(`${API_BASE}/admin/stats`, { headers: authHeaders() }),
      fetch(`${API_BASE}/admin/photographers`, { headers: authHeaders() })
    ]);

    if (statsRes.status === 401 || statsRes.status === 403 || listRes.status === 401 || listRes.status === 403) {
      handleAuthExpired("Accès administrateur requis.");
      return;
    }

    if (statsRes.ok) {
      const stats = await statsRes.json();
      document.getElementById('admin-stat-pending').textContent = stats.pendingCount ?? 0;
      document.getElementById('admin-stat-approved').textContent = stats.approvedCount ?? 0;
      document.getElementById('admin-stat-rejected').textContent = stats.rejectedCount ?? 0;
      document.getElementById('admin-stat-total').textContent = stats.totalCount ?? 0;
    }

    if (listRes.ok) {
      state.adminPhotographers = await listRes.json();
      renderAdminPhotographers();
    }
  } catch (err) {
    showToast("Erreur lors du chargement des données admin.", "error");
  }
}

function setAdminFilter(filter) {
  state.adminFilter = filter;
  document.querySelectorAll('.filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderAdminPhotographers();
}

function renderAdminPhotographers() {
  const container = document.getElementById('admin-photographers-list');
  if (!container) return;

  const list = state.adminFilter === 'ALL'
    ? state.adminPhotographers
    : state.adminPhotographers.filter(p => p.status === state.adminFilter);

  if (!list || list.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">👥</div>
        <h3>Aucun photographe dans cette catégorie</h3>
        <p>Les demandes d'accès des photographes apparaîtront ici.</p>
      </div>`;
    return;
  }

  const statusLabels = {
    PENDING: { label: 'En attente', cls: 'badge-pending' },
    APPROVED: { label: 'Autorisé', cls: 'badge-approved' },
    REJECTED: { label: 'Refusé', cls: 'badge-rejected' }
  };

  container.innerHTML = list.map(p => {
    const st = statusLabels[p.status] || { label: p.status, cls: '' };
    const createdDate = p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric'
    }) : '-';

    let actionsHtml = '';
    if (p.status === 'PENDING') {
      actionsHtml = `
        <button type="button" class="btn btn-success btn-sm" onclick="updatePhotographerAccess('${p.id}', 'approve')">✓ Autoriser</button>
        <button type="button" class="btn btn-danger btn-sm" onclick="updatePhotographerAccess('${p.id}', 'reject')">✕ Refuser</button>
      `;
    } else if (p.status === 'APPROVED') {
      actionsHtml = `
        <button type="button" class="btn btn-danger btn-sm" onclick="updatePhotographerAccess('${p.id}', 'reject')">Révoquer l'accès</button>
      `;
    } else {
      actionsHtml = `
        <button type="button" class="btn btn-success btn-sm" onclick="updatePhotographerAccess('${p.id}', 'approve')">✓ Ré-autoriser</button>
      `;
    }

    return `
      <div class="photographer-row">
        <div class="photographer-info">
          <div class="photographer-name-line">
            <span class="photographer-name">${escapeHtml(p.fullName || 'Sans nom')}</span>
            <span class="status-pill ${st.cls}">${st.label}</span>
          </div>
          <div class="photographer-meta">
            <span>✉️ ${escapeHtml(p.email)}</span>
            <span>📅 Inscrit le ${createdDate}</span>
            <span>📁 ${p.eventCount ?? 0} événement(s)</span>
          </div>
        </div>
        <div class="photographer-actions">
          ${actionsHtml}
        </div>
      </div>
    `;
  }).join('');
}

async function updatePhotographerAccess(photographerId, action) {
  try {
    const res = await fetch(`${API_BASE}/admin/photographers/${photographerId}/${action}`, {
      method: 'POST',
      headers: authHeaders()
    });
    if (res.status === 401 || res.status === 403) {
      handleAuthExpired("Accès administrateur requis.");
      return;
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `Erreur (${res.status})`);
    }
    const updated = await res.json();
    showToast(
      action === 'approve'
        ? `✅ Accès autorisé pour ${updated.fullName || updated.email}`
        : `🚫 Accès refusé/révoqué pour ${updated.fullName || updated.email}`,
      action === 'approve' ? 'success' : 'info'
    );
    await loadAdminData();
  } catch (err) {
    showToast(`Erreur : ${err.message}`, "error");
  }
}
