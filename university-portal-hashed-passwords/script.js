// ── Default data ──────────────────────────────────────────────
const defaultData = {
  sections: [
    {
      id: 1, name: 'Cyber Security', icon: '🔒',
      description: 'Learn to protect digital systems and networks',
      subsections: [
        { id: 1, name: 'Network Security',  description: 'Fundamentals of securing network infrastructure, firewalls, VPNs, and intrusion detection systems.', files: [] },
        { id: 2, name: 'Cryptography',      description: 'Study encryption algorithms, hashing, and secure communication protocols.', files: [] },
        { id: 3, name: 'Ethical Hacking',   description: 'Learn penetration testing techniques and vulnerability assessment.', files: [] }
      ]
    },
    {
      id: 2, name: 'Artificial Intelligence', icon: '🤖',
      description: 'Explore machine learning and AI applications',
      subsections: [
        { id: 1, name: 'Machine Learning',            description: 'Deep dive into supervised and unsupervised learning algorithms.', files: [] },
        { id: 2, name: 'Deep Learning',               description: 'Neural networks, CNNs, RNNs, and transformer architectures.', files: [] },
        { id: 3, name: 'Natural Language Processing', description: 'Text processing, sentiment analysis, and language models.', files: [] }
      ]
    },
    {
      id: 3, name: 'Gaming Development', icon: '🎮',
      description: 'Create interactive games and 3D experiences',
      subsections: [
        { id: 1, name: 'Game Engines', description: 'Learn Unity and Unreal Engine fundamentals.', files: [] },
        { id: 2, name: '3D Graphics',  description: 'Graphics programming, shaders, and rendering pipelines.', files: [] },
        { id: 3, name: 'Game Physics', description: 'Physics engines, collision detection, and particle systems.', files: [] }
      ]
    },
    {
      id: 4, name: 'Computer Science', icon: '💻',
      description: 'Fundamentals and advanced CS concepts',
      subsections: [
        { id: 1, name: 'Data Structures',    description: 'Arrays, linked lists, trees, graphs, and hash tables.', files: [] },
        { id: 2, name: 'Algorithms',         description: 'Sorting, searching, dynamic programming, and graph algorithms.', files: [] },
        { id: 3, name: 'Software Engineering', description: 'Design patterns, SOLID principles, and software architecture.', files: [] }
      ]
    }
  ],
  professors: [
    { id: 1, name: 'Ahmed Hassan',   title: 'Dr.', department: 'Cyber Security',         officeHours: 'Sun: 2–4 PM | Mon: 2–4 PM | Wed: 2–4 PM', email: 'a.hassan@university.edu',   office: 'Building A, Room 305' },
    { id: 2, name: 'Layla Mahmoud', title: 'Dr.', department: 'Artificial Intelligence', officeHours: 'Tue: 3–5 PM | Thu: 3–5 PM',                  email: 'l.mahmoud@university.edu', office: 'Building B, Room 210' }
  ]
};

// ── State ──────────────────────────────────────────────────────
let currentSection     = null;
let currentSubsection  = null;
let adminSessionActive = false;
let currentAdminRole   = null;
let currentNav         = 'home';

// Passwords stored as SHA-256 hashes — plaintext never in the code
const ADMIN_PASSWORD_HASHES = {
  files:     '755013f598c2125890fb01b1da25cb7b9ed581c902af7be98b1421df5e75dd74',
  professor: 'da0cca91aec04008a6d5912a8dcfaec2f6cb0e89c90f1a54a52befdc64b4842c',
  full:      'cf10d621e7df102d6ec5cbb78cf37c7d1cb09a3cd595c8d9a45beea52e5fca75'
};

async function hashPassword(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

// ── Init ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initializeData();
  showView('home');
  loadSections();
  renderSidebarStats();
  setupAdminHotkey();
});

function setupAdminHotkey() {
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyA') {
      e.preventDefault();
      toggleAdminPanel();
    }
  });
}

// ── Sidebar active state ───────────────────────────────────────
function updateSidebarActive(key) {
  document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById('sidebar-' + key);
  if (btn) btn.classList.add('active');
}


function renderSidebarStats() {
  const el = document.getElementById('sidebarStats');
  if (!el) return;
  const data = getData();
  const totalSubjects = data.sections.reduce((a, s) => a + s.subsections.length, 0);
  el.innerHTML = `
    📚 ${data.sections.length} Programs<br>
    📖 ${totalSubjects} Subjects<br>
    👨‍🏫 ${data.professors.length} Professors
  `;
}

// ── Breadcrumb ─────────────────────────────────────────────────
function renderBreadcrumb(containerId, crumbs) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = crumbs.map((c, i) => {
    const isLast = i === crumbs.length - 1;
    return (isLast
      ? `<span class="bc-item active">${c.label}</span>`
      : `<span class="bc-item" onclick="${c.action}">${c.label}</span>`) +
      (isLast ? '' : '<span class="bc-sep">›</span>');
  }).join('');
}

// ── Navigation ─────────────────────────────────────────────────
function navTo(key) {
  currentNav = key;
  document.querySelectorAll('.bnav-item').forEach(b => b.classList.remove('active'));
  const bnavBtn = document.getElementById('bnav-' + key);
  if (bnavBtn) bnavBtn.classList.add('active');
  updateSidebarActive(key);
  if (key === 'home') {
    showView('home');
    loadSections();
  } else if (key === 'professors') {
    showView('professors');
    loadProfessorHours();
  } else if (key === 'location') {
    showView('location');
  }
}

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById('view-' + id);
  if (el) el.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goBack(to) {
  if (to === 'home') {
    showView('home');
    loadSections();
    updateSidebarActive('home');
    document.querySelectorAll('.bnav-item').forEach(b => b.classList.remove('active'));
    const bnavBtn = document.getElementById('bnav-home');
    if (bnavBtn) bnavBtn.classList.add('active');
  } else if (to === 'subsections') {
    if (currentSection) {
      showView('subsections');
      renderSubsections(currentSection);
    }
  }
}

// ── Sections ───────────────────────────────────────────────────
function loadSections() {
  const data = getData();
  const grid = document.getElementById('sectionsGrid');
  grid.innerHTML = '';
  data.sections.forEach(section => {
    const card = document.createElement('div');
    card.className = 'section-card';
    card.innerHTML = `
      <span class="section-card-icon">${section.icon}</span>
      <h3>${section.name}</h3>
      <p>${section.description}</p>
    `;
    card.onclick = () => {
      currentSection = section;
      showView('subsections');
      renderSubsections(section);
    };
    grid.appendChild(card);
  });
}

// ── Subsections ────────────────────────────────────────────────
function renderSubsections(section) {
  document.getElementById('sectionTitle').textContent = section.icon + ' ' + section.name;
  const descEl = document.getElementById('sectionDesc');
  if (descEl) descEl.textContent = section.description;

  renderBreadcrumb('breadcrumb-subsections', [
    { label: 'Academic Programs', action: "goBack('home')" },
    { label: section.name }
  ]);

  const list = document.getElementById('subsectionsList');
  list.innerHTML = '';
  section.subsections.forEach(sub => {
    const item = document.createElement('div');
    item.className = 'subsection-item';
    item.innerHTML = `<h4>${sub.name}</h4><p>${sub.description}</p>`;
    item.onclick = () => {
      currentSubsection = sub;
      showView('content');
      renderContent(section, sub);
    };
    list.appendChild(item);
  });
}

// ── Content ────────────────────────────────────────────────────
function renderContent(section, sub) {
  document.getElementById('contentTitle').textContent = sub.name;
  document.getElementById('contentDescription').innerHTML =
    '<strong>Description:</strong><br>' + sub.description;

  renderBreadcrumb('breadcrumb-content', [
    { label: 'Academic Programs', action: "goBack('home')" },
    { label: section.name, action: "goBack('subsections')" },
    { label: sub.name }
  ]);

  const filesList = document.getElementById('filesList');
  filesList.innerHTML = '';

  if (sub.folders && sub.folders.length > 0) {
    sub.folders.forEach(folder => {
      const folderDiv = document.createElement('div');
      folderDiv.style.marginBottom = '16px';
      folderDiv.innerHTML = '<div style="font-weight:700;color:var(--primary);margin-bottom:8px;font-size:14px;">📁 ' + folder.name + '</div>';
      if (folder.files && folder.files.length > 0) {
        folder.files.forEach(file => {
          const fi = document.createElement('div');
          fi.className = 'file-item';
          fi.innerHTML =
            '<span class="file-item-icon">' + getFileIcon(file.type) + '</span>' +
            '<span class="file-item-name">' + file.name +
              (file.size ? ' <small style="color:var(--muted)">· ' + formatFileSize(file.size) + '</small>' : '') +
            '</span>' +
            '<span class="file-item-dl">⬇ Download</span>';
          fi.onclick = () => downloadFile(file);
          folderDiv.appendChild(fi);
        });
      } else {
        folderDiv.innerHTML += '<p style="color:var(--muted);font-size:13px;padding-left:8px;">No files yet.</p>';
      }
      filesList.appendChild(folderDiv);
    });
  } else {
    filesList.innerHTML = '<p style="color:var(--muted);font-size:14px;">No files available yet.</p>';
  }
}

function studyStudent() {
  if (!currentSubsection) return;
  alert('📚 Study Session Started!\n\nTopic: ' + currentSubsection.name + '\n\n✅ Good luck with your studies!');
}

// ── Professors ─────────────────────────────────────────────────
function loadProfessorHours() {
  const data = getData();
  const container = document.getElementById('professorHoursContent');
  container.innerHTML = '';
  if (!data.professors || data.professors.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px 0;">No professors added yet.</p>';
    return;
  }
  data.professors.forEach(prof => {
    const card = document.createElement('div');
    card.className = 'prof-card';
    const avatarHtml = prof.imageUrl
      ? `<img src="${prof.imageUrl}" class="prof-avatar" alt="${prof.name}">`
      : `<div class="prof-avatar-placeholder">👤</div>`;
    const scheduleRows = parseSchedule(prof.officeHours);
    card.innerHTML = `
      <div class="prof-card-top">
        ${avatarHtml}
        <div>
          <div class="prof-card-name">${prof.title || ''} ${prof.name}</div>
          <div class="prof-card-dept">${prof.department}</div>
        </div>
      </div>
      <div class="prof-card-body">
        ${prof.email  ? `<div class="prof-detail"><span class="prof-detail-icon">✉️</span><span class="prof-detail-val">${prof.email}</span></div>` : ''}
        ${prof.office ? `<div class="prof-detail"><span class="prof-detail-icon">📍</span><span class="prof-detail-val">${prof.office}</span></div>` : ''}
        <div class="prof-detail" style="margin-top:10px;">
          <span class="prof-detail-icon">🕐</span>
          <div style="flex:1">
            <div style="font-weight:700;font-size:13px;color:var(--text);margin-bottom:6px;">Office Hours</div>
            ${scheduleRows}
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function parseSchedule(hoursStr) {
  if (!hoursStr || hoursStr === 'Not set')
    return '<span style="font-size:13px;color:var(--muted);">Not set</span>';
  const parts = hoursStr.split('|').map(s => s.trim()).filter(Boolean);
  if (parts.length === 0) return '<span style="font-size:13px;color:var(--muted);">' + hoursStr + '</span>';
  return parts.map(p => {
    const [day, ...rest] = p.split(':');
    const time = rest.join(':').trim();
    return `<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-bottom:1px solid var(--border);">
      <span style="font-weight:600;color:var(--muted)">${day.trim()}</span>
      <span style="color:var(--text)">${time}</span>
    </div>`;
  }).join('');
}

// ── Data ───────────────────────────────────────────────────────
function initializeData() {
  if (!localStorage.getItem('universityData'))
    localStorage.setItem('universityData', JSON.stringify(defaultData));
}
function getData() { return JSON.parse(localStorage.getItem('universityData')); }
function saveData(data) {
  const meta = JSON.parse(JSON.stringify(data));
  meta.sections.forEach(s => s.subsections.forEach(sub => {
    if (sub.folders) sub.folders.forEach(folder => {
      if (folder.files) folder.files.forEach(file => {
        if (file.dataUrl) { saveFileToIDB(file.id, file.dataUrl); delete file.dataUrl; }
      });
    });
  }));
  localStorage.setItem('universityData', JSON.stringify(meta));
}

// ── IndexedDB ──────────────────────────────────────────────────
function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('universityFiles', 1);
    req.onupgradeneeded = e => e.target.result.createObjectStore('files');
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}
async function saveFileToIDB(id, dataUrl) {
  const db = await openIDB();
  const tx = db.transaction('files', 'readwrite');
  tx.objectStore('files').put(dataUrl, String(id));
}
async function getFileFromIDB(id) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction('files', 'readonly');
    const req = tx.objectStore('files').get(String(id));
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}
async function deleteFileFromIDB(id) {
  const db = await openIDB();
  const tx = db.transaction('files', 'readwrite');
  tx.objectStore('files').delete(String(id));
}

// ── Admin ──────────────────────────────────────────────────────
function toggleAdminPanel() {
  const modal = document.getElementById('adminModal');
  if (adminSessionActive) {
    modal.classList.add('hidden');
    adminSessionActive = false; currentAdminRole = null;
    resetAdminUI(); return;
  }
  modal.classList.toggle('hidden');
  if (!modal.classList.contains('hidden')) resetAdminUI();
}
function overlayClose(e) {
  if (e.target === document.getElementById('adminModal')) toggleAdminPanel();
}
function resetAdminUI() {
  show('adminRoleSelection'); hide('adminLogin'); hide('adminContent');
  const pw = document.getElementById('adminPassword');
  if (pw) pw.value = '';
}
function selectAdminRole(role) {
  currentAdminRole = role;
  const names = { files: '📁 Files Manager', professor: '👨‍🏫 Professor Manager', full: '🔑 Full Access' };
  document.getElementById('roleTitle').textContent = names[role];
  hide('adminRoleSelection'); show('adminLogin');
  document.getElementById('adminPassword').focus();
}
function backToRoleSelection() {
  currentAdminRole = null; show('adminRoleSelection'); hide('adminLogin');
  document.getElementById('adminPassword').value = '';
}
function verifyAdminPassword() {
  const pw = document.getElementById('adminPassword').value;
  hashPassword(pw).then(hash => {
    if (hash === ADMIN_PASSWORD_HASHES[currentAdminRole]) {
      adminSessionActive = true; hide('adminLogin'); show('adminContent');
      const names = { files: '📁 Files Manager', professor: '👨‍🏫 Professor Manager', full: '🔑 Full Access' };
      document.getElementById('adminRoleDisplay').textContent = 'Logged in as: ' + names[currentAdminRole];
      setupTabsForRole(); populateAdminPanel();
    } else {
      alert('❌ Incorrect password!');
      document.getElementById('adminPassword').value = '';
      document.getElementById('adminPassword').focus();
    }
  });
}
function setupTabsForRole() {
  const tabs = ['tab-manage','tab-files','tab-professor','tab-backup'];
  tabs.forEach(t => { const el = document.getElementById(t); if (el) el.style.display = 'none'; });
  if (currentAdminRole === 'files') {
    showTab('tab-manage'); showTab('tab-files'); switchAdminTab('manage');
  } else if (currentAdminRole === 'professor') {
    showTab('tab-professor'); switchAdminTab('professor');
  } else {
    tabs.forEach(t => showTab(t)); switchAdminTab('manage');
  }
}
function showTab(id) { const el = document.getElementById(id); if (el) el.style.display = ''; }
function logoutAdmin() { adminSessionActive = false; currentAdminRole = null; resetAdminUI(); }
function switchAdminTab(tab) {
  const panes = ['manageTab','filesTab','professorTab','backupTab'];
  panes.forEach(p => { const el = document.getElementById(p); if (el) { el.classList.remove('active'); el.classList.add('hidden'); } });
  document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
  const paneMap = { manage:'manageTab', files:'filesTab', professor:'professorTab', backup:'backupTab' };
  const tabMap  = { manage:'tab-manage', files:'tab-files', professor:'tab-professor', backup:'tab-backup' };
  const pane = document.getElementById(paneMap[tab]);
  if (pane) { pane.classList.add('active'); pane.classList.remove('hidden'); }
  const tabBtn = document.getElementById(tabMap[tab]);
  if (tabBtn) tabBtn.classList.add('active');
  if (tab === 'files')     loadCategoriesForUpload();
  if (tab === 'professor') loadProfessorsForDisplay();
}
function populateAdminPanel() {
  const data = getData();
  const sel  = document.getElementById('sectionSelect');
  sel.innerHTML = '<option value="">Select Section</option>';
  data.sections.forEach(s => {
    const o = document.createElement('option');
    o.value = s.id; o.textContent = s.name; sel.appendChild(o);
  });
  loadSubsectionsToEdit();
}
function loadSubsectionsToEdit() {
  const sectionId = parseInt(document.getElementById('sectionSelect').value);
  const data = getData();
  const container = document.getElementById('adminSubsectionsList');
  container.innerHTML = '';
  if (!sectionId) return;
  const section = data.sections.find(s => s.id === sectionId);
  if (!section) return;
  section.subsections.forEach(sub => {
    const item = document.createElement('div');
    item.className = 'admin-sub-item';
    item.innerHTML = `
      <div style="flex:1">
        <strong style="font-size:13px;">${sub.name}</strong>
        <p style="font-size:12px;color:var(--muted);margin-top:2px;">${sub.description.substring(0,60)}…</p>
      </div>
      <div class="admin-sub-item-btns">
        <button class="edit-btn" onclick="editSubsection(${sectionId},${sub.id})">Edit</button>
        <button class="del-btn"  onclick="deleteSubsection(${sectionId},${sub.id})">Del</button>
      </div>
    `;
    container.appendChild(item);
  });
}
function saveSubsection() {
  const sectionId = parseInt(document.getElementById('sectionSelect').value);
  const name = document.getElementById('subsectionName').value.trim();
  const desc = document.getElementById('subsectionDesc').value.trim();
  if (!sectionId || !name || !desc) { alert('Please fill in all fields'); return; }
  const data = getData();
  const section = data.sections.find(s => s.id === sectionId);
  if (!section) return;
  const existing = section.subsections.find(s => s.name === name);
  if (existing) { existing.description = desc; }
  else { section.subsections.push({ id: Math.max(...section.subsections.map(s => s.id), 0) + 1, name, description: desc, files: [] }); }
  saveData(data);
  document.getElementById('subsectionName').value = '';
  document.getElementById('subsectionDesc').value = '';
  alert('✅ Subsection saved!');
  loadSubsectionsToEdit();
}
function editSubsection(sectionId, subsectionId) {
  const data = getData();
  const section = data.sections.find(s => s.id === sectionId);
  const sub = section && section.subsections.find(s => s.id === subsectionId);
  if (!sub) return;
  document.getElementById('sectionSelect').value   = sectionId;
  document.getElementById('subsectionName').value  = sub.name;
  document.getElementById('subsectionDesc').value  = sub.description;
  loadSubsectionsToEdit();
}
function deleteSubsection(sectionId, subsectionId) {
  if (!confirm('Delete this subsection?')) return;
  const data = getData();
  const section = data.sections.find(s => s.id === sectionId);
  if (section) {
    section.subsections = section.subsections.filter(s => s.id !== subsectionId);
    saveData(data); alert('✅ Deleted!'); loadSubsectionsToEdit();
  }
}
function exportData() {
  const data = getData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'university-data-backup.json'; link.click();
  alert('✅ Exported!');
}
function resetToDefault() {
  if (!confirm('⚠️ This will erase all changes. Continue?')) return;
  localStorage.setItem('universityData', JSON.stringify(defaultData));
  alert('✅ Reset complete!');
  loadSections(); renderSidebarStats();
  toggleAdminPanel();
}

// ── File upload ────────────────────────────────────────────────
let pendingFile  = null;
let activeFolder = null;

function handleFileSelected(input) {
  if (input.files && input.files[0]) {
    pendingFile = input.files[0];
    document.getElementById('selectedFileName').textContent = pendingFile.name;
    show('selectedFileInfo');
    document.getElementById('fileUploadArea').classList.add('has-file');
  }
}
function clearSelectedFile() {
  pendingFile = null;
  document.getElementById('realFileInput').value = '';
  hide('selectedFileInfo');
  document.getElementById('fileUploadArea').classList.remove('has-file');
}
function loadCategoriesForUpload() {
  const data = getData();
  const sel  = document.getElementById('uploadSectionSelect');
  sel.innerHTML = '<option value="">— Select Section —</option>';
  data.sections.forEach(s => {
    const o = document.createElement('option');
    o.value = s.id; o.textContent = s.icon + ' ' + s.name; sel.appendChild(o);
  });
  hide('step2'); hide('step3'); hide('step4'); activeFolder = null;
}
function loadUploadSubsections() {
  const data = getData();
  const sectionId = parseInt(document.getElementById('uploadSectionSelect').value);
  hide('step2'); hide('step3'); hide('step4'); activeFolder = null;
  if (!sectionId) return;
  const section = data.sections.find(s => s.id === sectionId);
  if (!section) return;
  const sel = document.getElementById('uploadSubsectionSelect');
  sel.innerHTML = '<option value="">— Select Subject —</option>';
  section.subsections.forEach(sub => {
    const o = document.createElement('option');
    o.value = sub.id; o.textContent = sub.name; sel.appendChild(o);
  });
  show('step2');
}
function loadFolders() {
  const data = getData();
  const sectionId    = parseInt(document.getElementById('uploadSectionSelect').value);
  const subsectionId = parseInt(document.getElementById('uploadSubsectionSelect').value);
  hide('step3'); hide('step4'); activeFolder = null;
  if (!sectionId || !subsectionId) return;
  const section    = data.sections.find(s => s.id === sectionId);
  const subsection = section && section.subsections.find(s => s.id === subsectionId);
  if (!subsection) return;
  if (!subsection.folders) subsection.folders = [];
  saveData(data);
  renderFoldersGrid(sectionId, subsectionId, subsection.folders);
  show('step3');
}
function renderFoldersGrid(sectionId, subsectionId, folders) {
  const grid = document.getElementById('foldersGrid');
  grid.innerHTML = '';
  if (folders.length === 0) {
    grid.innerHTML = '<p style="color:var(--muted);font-size:13px;">No folders yet — create one below.</p>';
    return;
  }
  folders.forEach(folder => {
    const btn = document.createElement('button');
    const isActive = activeFolder &&
      activeFolder.folderName === folder.name &&
      parseInt(activeFolder.sectionId) === parseInt(sectionId) &&
      parseInt(activeFolder.subsectionId) === parseInt(subsectionId);
    btn.className = 'folder-btn' + (isActive ? ' active-folder' : '');
    btn.setAttribute('data-folder', folder.name);
    btn.textContent = '📁 ' + folder.name + ' (' + (folder.files ? folder.files.length : 0) + ')';
    btn.onclick = function() {
      const sid   = parseInt(document.getElementById('uploadSectionSelect').value);
      const subid = parseInt(document.getElementById('uploadSubsectionSelect').value);
      selectFolder(sid, subid, this.getAttribute('data-folder'));
    };
    grid.appendChild(btn);
  });
}
function createFolder() {
  const name = document.getElementById('newFolderName').value.trim();
  if (!name) { alert('Enter a folder name'); return; }
  const data = getData();
  const sectionId    = parseInt(document.getElementById('uploadSectionSelect').value);
  const subsectionId = parseInt(document.getElementById('uploadSubsectionSelect').value);
  const section    = data.sections.find(s => s.id === sectionId);
  const subsection = section && section.subsections.find(s => s.id === subsectionId);
  if (!subsection) return;
  if (!subsection.folders) subsection.folders = [];
  if (subsection.folders.some(f => f.name.toLowerCase() === name.toLowerCase())) { alert('Folder already exists!'); return; }
  subsection.folders.push({ name, files: [] });
  saveData(data);
  document.getElementById('newFolderName').value = '';
  renderFoldersGrid(sectionId, subsectionId, subsection.folders);
  selectFolder(sectionId, subsectionId, name);
}
function selectFolder(sectionId, subsectionId, folderName) {
  activeFolder = { sectionId: parseInt(sectionId), subsectionId: parseInt(subsectionId), folderName };
  document.getElementById('activeFolderName').textContent = folderName;
  show('step4'); clearSelectedFile(); renderFolderFiles();
  document.querySelectorAll('.folder-btn').forEach(b => {
    b.classList.toggle('active-folder', b.getAttribute('data-folder') === folderName);
  });
}
function renderFolderFiles() {
  if (!activeFolder) return;
  const data = getData();
  const section    = data.sections.find(s => s.id === activeFolder.sectionId);
  const subsection = section && section.subsections.find(s => s.id === activeFolder.subsectionId);
  const folder     = subsection && subsection.folders && subsection.folders.find(f => f.name === activeFolder.folderName);
  const container  = document.getElementById('folderFilesList');
  container.innerHTML = '';
  if (!folder || !folder.files || folder.files.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);font-size:13px;margin-top:10px;">No files uploaded yet.</p>';
    return;
  }
  folder.files.forEach(file => {
    const row = document.createElement('div');
    row.className = 'folder-file-row';
    row.innerHTML = `
      <span>${getFileIcon(file.type)} ${file.name} <small style="color:var(--muted)">${formatFileSize(file.size)}</small></span>
      <div class="folder-file-actions">
        <button class="edit-btn" onclick="downloadFile(${JSON.stringify(file).replace(/"/g,'&quot;')})">⬇</button>
        <button class="del-btn"  onclick="deleteFileFromFolder('${file.id}')">🗑</button>
      </div>
    `;
    container.appendChild(row);
  });
}
function uploadFileToFolder() {
  if (!activeFolder) { alert('Select a folder first'); return; }
  if (!pendingFile)  { alert('Choose a file first');   return; }
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = getData();
      const section    = data.sections.find(s => parseInt(s.id) === activeFolder.sectionId);
      if (!section) { alert('Section not found'); return; }
      const subsection = section.subsections.find(s => parseInt(s.id) === activeFolder.subsectionId);
      if (!subsection)  { alert('Subject not found');  return; }
      if (!subsection.folders) subsection.folders = [];
      const folder = subsection.folders.find(f => f.name === activeFolder.folderName);
      if (!folder) { alert('Folder not found'); return; }
      if (!folder.files) folder.files = [];
      const ext    = pendingFile.name.split('.').pop().toLowerCase();
      const fileId = Date.now();
      folder.files.push({ id: fileId, name: pendingFile.name, type: ext, mimeType: pendingFile.type || getMimeFromExt(ext), size: pendingFile.size, uploadedAt: new Date().toISOString() });
      saveFileToIDB(fileId, e.target.result).then(() => {
        saveData(data); clearSelectedFile(); alert('✅ File uploaded!');
        renderFolderFiles(); renderFoldersGrid(activeFolder.sectionId, activeFolder.subsectionId, subsection.folders);
      }).catch(err => alert('❌ Save failed: ' + err.message));
    } catch(err) { alert('❌ Upload error: ' + err.message); }
  };
  reader.onerror = () => alert('❌ Could not read file.');
  reader.readAsDataURL(pendingFile);
}
function deleteFileFromFolder(fileId) {
  if (!confirm('Delete this file?')) return;
  const data = getData();
  const section    = data.sections.find(s => parseInt(s.id) === activeFolder.sectionId);
  const subsection = section && section.subsections.find(s => parseInt(s.id) === activeFolder.subsectionId);
  const folder     = subsection && subsection.folders && subsection.folders.find(f => f.name === activeFolder.folderName);
  if (folder) {
    folder.files = folder.files.filter(f => String(f.id) !== String(fileId));
    deleteFileFromIDB(fileId); saveData(data); renderFolderFiles();
    renderFoldersGrid(activeFolder.sectionId, activeFolder.subsectionId, subsection.folders);
  }
}
function downloadFile(file) {
  if (!file || !file.id) { alert('File not available.'); return; }
  getFileFromIDB(file.id).then(dataUrl => {
    if (!dataUrl) { alert('File not found.'); return; }
    const link = document.createElement('a');
    link.href = dataUrl; link.download = file.name;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  }).catch(err => alert('❌ Could not load file: ' + err.message));
}

// ── Professor Admin ────────────────────────────────────────────
function previewProfImage() {
  const input = document.getElementById('profImage');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = e => { document.getElementById('profImagePreview').src = e.target.result; };
    reader.readAsDataURL(input.files[0]);
  }
}
function saveProfessor() {
  const firstName  = document.getElementById('profFirstName').value.trim();
  const lastName   = document.getElementById('profLastName').value.trim();
  const department = document.getElementById('profDepartment').value.trim();
  const email      = document.getElementById('profEmail').value.trim();
  const office     = document.getElementById('profOffice').value.trim();
  if (!firstName || !lastName || !department) { alert('Fill in First Name, Last Name and Department'); return; }
  const days = ['sun','mon','tue','wed','thu'];
  const dayName = ['Sun','Mon','Tue','Wed','Thu'];
  const entries = [];
  days.forEach((d,i) => {
    const v = document.getElementById('prof-' + d).value.trim();
    if (v) entries.push(dayName[i] + ': ' + v);
  });
  const officeHours = entries.length ? entries.join(' | ') : 'Not set';
  const img      = document.getElementById('profImagePreview');
  const imageUrl = (img && img.src && !img.src.includes('placeholder')) ? img.src : null;
  const data = getData();
  data.professors.push({
    id: Math.max(...data.professors.map(p => p.id), 0) + 1,
    name: firstName + ' ' + lastName,
    title: 'Dr.', department, officeHours, email, office, imageUrl
  });
  saveData(data);
  ['profFirstName','profLastName','profDepartment','profEmail','profOffice'].forEach(id => { document.getElementById(id).value = ''; });
  days.forEach(d => { document.getElementById('prof-' + d).value = ''; });
  if (img) img.src = 'https://via.placeholder.com/120?text=Photo';
  alert('✅ Professor saved!');
  renderSidebarStats();
  loadProfessorsForDisplay();
}
function deleteProfessor(id) {
  if (!confirm('Delete this professor?')) return;
  const data = getData();
  data.professors = data.professors.filter(p => p.id !== id);
  saveData(data); renderSidebarStats();
  loadProfessorsForDisplay();
}
function loadProfessorsForDisplay() {
  const data = getData();
  const container = document.getElementById('professorsList');
  container.innerHTML = '';
  if (!data.professors || data.professors.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);text-align:center;">No professors added yet</p>';
    return;
  }
  data.professors.forEach(prof => {
    const div = document.createElement('div');
    div.className = 'admin-prof-item';
    div.innerHTML = `
      <div class="admin-prof-info">
        <strong>${prof.title || ''} ${prof.name}</strong>
        <p>${prof.department} | ${prof.officeHours}</p>
        ${prof.email ? '<p>' + prof.email + '</p>' : ''}
      </div>
      <button class="del-btn" onclick="deleteProfessor(${prof.id})">Delete</button>
    `;
    container.appendChild(div);
  });
}

// ── Helpers ────────────────────────────────────────────────────
function show(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); }
function hide(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden');    }

function getFileIcon(type) {
  const m = { pdf:'📕',docx:'📝',doc:'📝',pptx:'📊',ppt:'📊',xlsx:'📗',xls:'📗',png:'🖼',jpg:'🖼',jpeg:'🖼',zip:'🗜',mp4:'🎬' };
  return m[type] || '📄';
}
function getMimeFromExt(ext) {
  const m = { pdf:'application/pdf',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',zip:'application/zip',mp4:'video/mp4' };
  return m[ext] || 'application/octet-stream';
}
function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB';
  return (bytes/(1024*1024)).toFixed(1) + ' MB';
}
