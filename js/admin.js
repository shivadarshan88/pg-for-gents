/**
 * Admin Dashboard Controller for PG for Gents · Bagalur Cross
 */
(function () {
  'use strict';

  let state = PGStore.load();
  let activeTab = 'overview';

  const TAB_TITLES = {
    overview: 'Dashboard Overview',
    rooms: 'Rooms & Bed Availability',
    residents: 'Residents & Rent Tracker',
    inquiries: 'Visit & Booking Inquiries',
    gallery: 'Images & Photo Gallery',
    'menu-notices': 'Food Menu & Public Notices',
    settings: 'PG Settings & Backup'
  };

  const els = {
    loginView: document.getElementById('login-view'),
    dashboardView: document.getElementById('dashboard-view'),
    loginForm: document.getElementById('login-form'),
    loginUser: document.getElementById('login-user'),
    loginPass: document.getElementById('login-pass'),
    loginRemember: document.getElementById('login-remember'),
    loginError: document.getElementById('login-error'),
    fillDemoBtn: document.getElementById('fill-demo-btn'),
    logoutBtn: document.getElementById('logout-btn'),
    adminNav: document.getElementById('admin-nav'),
    topbarTitle: document.getElementById('topbar-title'),
    topbarSubtitle: document.getElementById('topbar-subtitle'),
    countRooms: document.getElementById('count-rooms'),
    countResidents: document.getElementById('count-residents'),
    countInquiries: document.getElementById('count-inquiries'),
    countGallery: document.getElementById('count-gallery'),
    kpiGrid: document.getElementById('kpi-grid'),
    occupancyChart: document.getElementById('occupancy-chart'),
    overviewInquiries: document.getElementById('overview-inquiries'),
    roomsTableBody: document.getElementById('rooms-table-body'),
    residentsTableBody: document.getElementById('residents-table-body'),
    residentSearch: document.getElementById('resident-search'),
    residentStatusFilter: document.getElementById('resident-status-filter'),
    inquiriesTableBody: document.getElementById('inquiries-table-body'),
    inquiryStatusFilter: document.getElementById('inquiry-status-filter'),
    galleryAddForm: document.getElementById('gallery-add-form'),
    adminGalleryGrid: document.getElementById('admin-gallery-grid'),
    noticeForm: document.getElementById('notice-form'),
    adminNoticesList: document.getElementById('admin-notices-list'),
    adminMenuTbody: document.getElementById('admin-menu-tbody'),
    saveMenuBtn: document.getElementById('save-menu-btn'),
    settingsForm: document.getElementById('settings-form'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    importJsonInput: document.getElementById('import-json-input'),
    resetDemoBtn: document.getElementById('reset-demo-btn'),
    roomModal: document.getElementById('room-modal'),
    roomForm: document.getElementById('room-form'),
    closeRoomModal: document.getElementById('close-room-modal'),
    openRoomModalBtn: document.getElementById('open-room-modal-btn'),
    quickAddRoomBtn: document.getElementById('quick-add-room-btn'),
    residentModal: document.getElementById('resident-modal'),
    residentForm: document.getElementById('resident-form'),
    closeResidentModal: document.getElementById('close-resident-modal'),
    openResidentModalBtn: document.getElementById('open-resident-modal-btn'),
    toast: document.getElementById('toast')
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove('show'), 3200);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function saveState(message) {
    PGStore.save(state);
    renderAll();
    if (message) showToast(message);
  }

  function syncAuthView() {
    const authed = PGStore.isAdminLoggedIn();
    els.loginView.style.display = authed ? 'none' : 'grid';
    els.dashboardView.style.display = authed ? 'grid' : 'none';
    if (authed) {
      renderAll();
    }
  }

  function switchTab(tab) {
    activeTab = tab;
    els.adminNav.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('.tab-pane').forEach((pane) => {
      pane.classList.toggle('active', pane.id === 'tab-' + tab);
    });
    els.topbarTitle.textContent = TAB_TITLES[tab] || 'Admin Dashboard';
  }

  function renderCountsAndOverview() {
    els.topbarSubtitle.textContent = state.settings.address;
    els.countRooms.textContent = state.rooms.length;
    els.countResidents.textContent = state.residents.length;
    const newInqCount = state.inquiries.filter((i) => i.status === 'New' || i.status === 'Visit Scheduled').length;
    els.countInquiries.textContent = newInqCount;
    els.countGallery.textContent = state.gallery.length;

    const totalBeds = state.rooms.reduce((s, r) => s + (Number(r.totalBeds) || 0), 0);
    const occupiedBeds = state.rooms.reduce((s, r) => s + (Number(r.occupiedBeds) || 0), 0);
    const vacantBeds = Math.max(0, totalBeds - occupiedBeds);
    const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    const estRevenue = state.rooms.reduce((s, r) => s + (Number(r.occupiedBeds) || 0) * (Number(r.rent) || 0), 0);
    const pendingRentCount = state.residents.filter((r) => r.rentStatus !== 'Paid').length;

    els.kpiGrid.innerHTML = `
      <div class="kpi-card">
        <small>Total PG Beds</small>
        <strong>${totalBeds}</strong>
        <div class="kpi-sub">${occupiedBeds} occupied &middot; ${vacantBeds} vacant</div>
      </div>
      <div class="kpi-card">
        <small>Occupancy Rate</small>
        <strong>${occupancyPct}%</strong>
        <div class="kpi-sub" style="color:var(--navy);">${state.rooms.length} room groups active</div>
      </div>
      <div class="kpi-card">
        <small>Projected Monthly Rent</small>
        <strong>${PGStore.formatINR(estRevenue)}</strong>
        <div class="kpi-sub" style="color:${pendingRentCount ? 'var(--amber)' : 'var(--emerald)'};">
          ${pendingRentCount ? pendingRentCount + ' resident rent pending' : 'All tracked rents settled'}
        </div>
      </div>
      <div class="kpi-card">
        <small>Active Inquiries</small>
        <strong>${state.inquiries.length}</strong>
        <div class="kpi-sub" style="color:var(--accent);">${newInqCount} awaiting follow-up</div>
      </div>
    `;

    els.occupancyChart.innerHTML = state.rooms.map((r) => {
      const tot = Number(r.totalBeds) || 0;
      const occ = Math.min(tot, Math.max(0, Number(r.occupiedBeds) || 0));
      const pct = tot > 0 ? Math.round((occ / tot) * 100) : 0;
      return `
        <div class="chart-row">
          <div class="chart-labels">
            <span>${escapeHtml(r.sharingType)} (Rm ${escapeHtml(r.roomNumber)})</span>
            <span>${occ} / ${tot} beds (${pct}%)</span>
          </div>
          <div class="chart-track">
            <div class="chart-fill" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('');

    const recent = state.inquiries.slice(0, 4);
    els.overviewInquiries.innerHTML = recent.length ? recent.map((inq) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eef0f3;">
        <div>
          <strong style="color:var(--navy);font-size:0.92rem;">${escapeHtml(inq.name)}</strong>
          <div style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(inq.sharingType)} &middot; ${escapeHtml(inq.phone)}</div>
        </div>
        <span class="status-pill ${statusClass(inq.status)}">${escapeHtml(inq.status)}</span>
      </div>
    `).join('') : '<p style="color:var(--text-muted);">No inquiries yet.</p>';
  }

  function statusClass(status) {
    switch (status) {
      case 'Paid':
      case 'Converted': return 'pill-green';
      case 'Pending':
      case 'Visit Scheduled': return 'pill-amber';
      case 'Overdue': return 'pill-red';
      case 'New':
      case 'Contacted': return 'pill-blue';
      default: return 'pill-gray';
    }
  }

  function renderRoomsTable() {
    els.roomsTableBody.innerHTML = state.rooms.map((r) => {
      const tot = Number(r.totalBeds) || 0;
      const occ = Math.min(tot, Math.max(0, Number(r.occupiedBeds) || 0));
      const vac = Math.max(0, tot - occ);
      return `
        <tr>
          <td><img class="admin-room-thumb" src="${escapeHtml(r.image || 'assets/images/room-double.svg')}" alt="" /></td>
          <td>
            <strong style="color:var(--navy);">Room ${escapeHtml(r.roomNumber)}</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(r.floor)}</div>
          </td>
          <td>${escapeHtml(r.sharingType)}</td>
          <td><strong>${PGStore.formatINR(r.rent)}</strong></td>
          <td>${PGStore.formatINR(r.deposit)}</td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" class="btn btn-outline btn-sm occ-step-btn" data-id="${escapeHtml(r.id)}" data-delta="-1" title="Decrease occupied beds">&minus;</button>
              <span style="min-width:68px;text-align:center;font-weight:700;">${occ} / ${tot}</span>
              <button type="button" class="btn btn-outline btn-sm occ-step-btn" data-id="${escapeHtml(r.id)}" data-delta="1" title="Increase occupied beds">+</button>
            </div>
            <div style="font-size:0.75rem;color:${vac > 0 ? 'var(--emerald)' : 'var(--rose)'};margin-top:3px;font-weight:600;">
              ${vac} vacant
            </div>
          </td>
          <td>
            <div class="toolbar-row">
              <button type="button" class="btn btn-outline btn-sm edit-room-btn" data-id="${escapeHtml(r.id)}">Edit</button>
              <button type="button" class="btn danger-btn btn-sm del-room-btn" data-id="${escapeHtml(r.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderResidentsTable() {
    const query = (els.residentSearch.value || '').trim().toLowerCase();
    const filter = els.residentStatusFilter.value;

    const list = state.residents.filter((res) => {
      const matchesStatus = filter === 'all' || res.rentStatus === filter;
      const matchesQuery = !query ||
        res.name.toLowerCase().includes(query) ||
        String(res.roomNumber).toLowerCase().includes(query) ||
        String(res.phone).toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    if (!list.length) {
      els.residentsTableBody.innerHTML = '<tr><td colspan="6" style="color:var(--text-muted);text-align:center;padding:24px;">No matching residents found.</td></tr>';
      return;
    }

    els.residentsTableBody.innerHTML = list.map((res) => `
      <tr>
        <td>
          <strong style="color:var(--navy);">${escapeHtml(res.name)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(res.phone)} &middot; ${escapeHtml(res.occupation || '')}</div>
        </td>
        <td>
          <strong>Room ${escapeHtml(res.roomNumber)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(res.sharingType)}</div>
        </td>
        <td><strong>${PGStore.formatINR(res.rent)}</strong></td>
        <td>${escapeHtml(res.joinDate || '-')}</td>
        <td>
          <button type="button" class="status-pill ${statusClass(res.rentStatus)} toggle-rent-btn" data-id="${escapeHtml(res.id)}" style="border:none;cursor:pointer;" title="Click to cycle Paid / Pending / Overdue">
            ${escapeHtml(res.rentStatus)} &#8635;
          </button>
        </td>
        <td>
          <div class="toolbar-row">
            <button type="button" class="btn btn-outline btn-sm edit-res-btn" data-id="${escapeHtml(res.id)}">Edit</button>
            <button type="button" class="btn danger-btn btn-sm del-res-btn" data-id="${escapeHtml(res.id)}">Remove</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function renderInquiriesTable() {
    const filter = els.inquiryStatusFilter.value;
    const list = state.inquiries.filter((i) => filter === 'all' || i.status === filter);

    if (!list.length) {
      els.inquiriesTableBody.innerHTML = '<tr><td colspan="5" style="color:var(--text-muted);text-align:center;padding:24px;">No inquiries in this view.</td></tr>';
      return;
    }

    els.inquiriesTableBody.innerHTML = list.map((inq) => `
      <tr>
        <td>
          <strong style="color:var(--navy);">${escapeHtml(inq.name)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(inq.phone)} &middot; ${escapeHtml(inq.occupation || '')}</div>
        </td>
        <td>
          <strong>${escapeHtml(inq.sharingType)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">Move-in: ${escapeHtml(inq.moveInDate || 'Flexible')}</div>
        </td>
        <td style="max-width:260px;font-size:0.84rem;color:var(--text-muted);">${escapeHtml(inq.message)}</td>
        <td>
          <select class="form-control inq-status-select" data-id="${escapeHtml(inq.id)}" style="padding:6px 10px;font-size:0.83rem;min-width:140px;">
            ${['New', 'Contacted', 'Visit Scheduled', 'Converted', 'Closed'].map((st) =>
              `<option value="${st}" ${inq.status === st ? 'selected' : ''}>${st}</option>`
            ).join('')}
          </select>
        </td>
        <td>
          <div class="toolbar-row">
            <button type="button" class="btn btn-navy btn-sm convert-inq-btn" data-id="${escapeHtml(inq.id)}">Check-In</button>
            <button type="button" class="btn danger-btn btn-sm del-inq-btn" data-id="${escapeHtml(inq.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function renderGalleryAdmin() {
    els.adminGalleryGrid.innerHTML = state.gallery.map((g) => `
      <div class="admin-gal-card">
        <img src="${escapeHtml(g.url)}" alt="${escapeHtml(g.title)}" />
        <div class="admin-gal-body">
          <span class="gallery-cat">${escapeHtml(g.category)}</span>
          <strong style="font-size:0.92rem;color:var(--navy);">${escapeHtml(g.title)}</strong>
          <p style="margin:0;font-size:0.8rem;color:var(--text-muted);flex:1;">${escapeHtml(g.caption)}</p>
          <button type="button" class="btn danger-btn btn-sm del-gal-btn" data-id="${escapeHtml(g.id)}" style="margin-top:8px;">Delete Photo</button>
        </div>
      </div>
    `).join('');
  }

  function renderNoticesAndMenu() {
    els.adminNoticesList.innerHTML = state.notices.length ? state.notices.map((n) => `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:12px;border:1px solid var(--border);border-radius:10px;margin-bottom:10px;background:${n.active ? '#fffdf8' : '#f8f9fa'};">
        <div>
          <strong style="color:var(--navy);">${escapeHtml(n.title)}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);">${escapeHtml(n.message)}</div>
        </div>
        <div class="toolbar-row">
          <button type="button" class="btn btn-outline btn-sm toggle-notice-btn" data-id="${escapeHtml(n.id)}">
            ${n.active ? 'Hide from Site' : 'Publish'}
          </button>
          <button type="button" class="btn danger-btn btn-sm del-notice-btn" data-id="${escapeHtml(n.id)}">Delete</button>
        </div>
      </div>
    `).join('') : '<p style="color:var(--text-muted);">No notices added yet.</p>';

    els.adminMenuTbody.innerHTML = state.menu.map((m, idx) => `
      <tr>
        <td><strong>${escapeHtml(m.day)}</strong></td>
        <td><input type="text" class="form-control menu-input" data-idx="${idx}" data-meal="breakfast" value="${escapeHtml(m.breakfast)}" /></td>
        <td><input type="text" class="form-control menu-input" data-idx="${idx}" data-meal="lunch" value="${escapeHtml(m.lunch)}" /></td>
        <td><input type="text" class="form-control menu-input" data-idx="${idx}" data-meal="dinner" value="${escapeHtml(m.dinner)}" /></td>
      </tr>
    `).join('');
  }

  function renderSettingsForm() {
    const s = state.settings;
    document.getElementById('set-pgname').value = s.pgName;
    document.getElementById('set-warden').value = s.wardenName;
    document.getElementById('set-tagline').value = s.tagline;
    document.getElementById('set-address').value = s.address;
    document.getElementById('set-phone').value = s.phone;
    document.getElementById('set-whatsapp').value = s.whatsapp;
    document.getElementById('set-email').value = s.email;
    document.getElementById('set-hours').value = s.visitingHours;
    document.getElementById('set-admin-user').value = s.adminUser;
    document.getElementById('set-admin-pass').value = s.adminPass;
  }

  function renderAll() {
    renderCountsAndOverview();
    renderRoomsTable();
    renderResidentsTable();
    renderInquiriesTable();
    renderGalleryAdmin();
    renderNoticesAndMenu();
    renderSettingsForm();
  }

  function openRoomModal(room) {
    document.getElementById('room-modal-title').textContent = room ? 'Edit Room ' + room.roomNumber : 'Add New Room';
    document.getElementById('rm-id').value = room ? room.id : '';
    document.getElementById('rm-number').value = room ? room.roomNumber : '';
    document.getElementById('rm-floor').value = room ? room.floor : '2nd Floor';
    document.getElementById('rm-sharing').value = room ? room.sharingType : '2 Sharing';
    document.getElementById('rm-rent').value = room ? room.rent : 7500;
    document.getElementById('rm-deposit').value = room ? room.deposit : 7000;
    document.getElementById('rm-total').value = room ? room.totalBeds : 4;
    document.getElementById('rm-occupied').value = room ? room.occupiedBeds : 2;
    document.getElementById('rm-image').value = room ? room.image : 'assets/images/room-double.svg';
    document.getElementById('rm-features').value = room && Array.isArray(room.features) ? room.features.join(', ') : 'Attached Bathroom, Study Desk, High-Speed Wi-Fi, Wardrobe';
    document.getElementById('rm-desc').value = room ? room.description : '';
    els.roomModal.classList.add('open');
  }

  function openResidentModal(res, prefill) {
    document.getElementById('resident-modal-title').textContent = res ? 'Edit Resident' : 'Add New Resident';
    document.getElementById('res-id').value = res ? res.id : '';
    document.getElementById('res-name').value = res ? res.name : (prefill ? prefill.name : '');
    document.getElementById('res-phone').value = res ? res.phone : (prefill ? prefill.phone : '');
    document.getElementById('res-room').value = res ? res.roomNumber : '';
    document.getElementById('res-sharing').value = res ? res.sharingType : (prefill ? prefill.sharingType : '2 Sharing');
    document.getElementById('res-rent').value = res ? res.rent : 7800;
    document.getElementById('res-join').value = res ? res.joinDate : (prefill && prefill.moveInDate ? prefill.moveInDate : new Date().toISOString().slice(0, 10));
    document.getElementById('res-occupation').value = res ? (res.occupation || '') : (prefill ? prefill.occupation : '');
    document.getElementById('res-status').value = res ? res.rentStatus : 'Paid';
    document.getElementById('res-notes').value = res ? (res.notes || '') : '';
    els.residentModal.classList.add('open');
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const maxW = 1000;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function bindEvents() {
    els.fillDemoBtn.addEventListener('click', () => {
      els.loginUser.value = state.settings.adminUser || 'admin';
      els.loginPass.value = state.settings.adminPass || 'admin123';
    });

    els.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state = PGStore.load();
      const u = els.loginUser.value.trim();
      const p = els.loginPass.value;
      if (u === state.settings.adminUser && p === state.settings.adminPass) {
        els.loginError.style.display = 'none';
        PGStore.setAdminLoggedIn(true, els.loginRemember.checked);
        syncAuthView();
        showToast('Signed in to Bagalur Cross PG Admin');
      } else {
        els.loginError.textContent = 'Invalid username or password. Default: admin / admin123';
        els.loginError.style.display = 'block';
      }
    });

    els.logoutBtn.addEventListener('click', () => {
      PGStore.setAdminLoggedIn(false);
      syncAuthView();
    });

    els.adminNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.admin-nav-btn');
      if (btn) switchTab(btn.getAttribute('data-tab'));
    });

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-jump')));
    });

    // Rooms Actions
    els.openRoomModalBtn.addEventListener('click', () => openRoomModal(null));
    els.quickAddRoomBtn.addEventListener('click', () => {
      switchTab('rooms');
      openRoomModal(null);
    });
    els.closeRoomModal.addEventListener('click', () => els.roomModal.classList.remove('open'));

    els.roomForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('rm-id').value;
      const sharingEl = document.getElementById('rm-sharing');
      const sharingType = sharingEl.value;
      const sharingCode = Number(sharingEl.selectedOptions[0].getAttribute('data-code')) || 2;
      const totalBeds = Math.max(1, Number(document.getElementById('rm-total').value) || 1);
      const occupiedBeds = Math.min(totalBeds, Math.max(0, Number(document.getElementById('rm-occupied').value) || 0));

      const payload = {
        id: id || PGStore.uid('rm'),
        roomNumber: document.getElementById('rm-number').value.trim(),
        floor: document.getElementById('rm-floor').value.trim(),
        sharingType,
        sharingCode,
        rent: Number(document.getElementById('rm-rent').value) || 6500,
        deposit: Number(document.getElementById('rm-deposit').value) || 5000,
        totalBeds,
        occupiedBeds,
        attachedBath: true,
        image: document.getElementById('rm-image').value,
        features: document.getElementById('rm-features').value.split(',').map((s) => s.trim()).filter(Boolean),
        description: document.getElementById('rm-desc').value.trim()
      };

      const idx = state.rooms.findIndex((r) => r.id === payload.id);
      if (idx >= 0) state.rooms[idx] = payload;
      else state.rooms.push(payload);

      els.roomModal.classList.remove('open');
      saveState('Room saved and synced to public website.');
    });

    els.roomsTableBody.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('.occ-step-btn');
      if (stepBtn) {
        const id = stepBtn.getAttribute('data-id');
        const delta = Number(stepBtn.getAttribute('data-delta'));
        const room = state.rooms.find((r) => r.id === id);
        if (!room) return;
        room.occupiedBeds = Math.min(Number(room.totalBeds) || 0, Math.max(0, (Number(room.occupiedBeds) || 0) + delta));
        saveState('Updated bed occupancy for Room ' + room.roomNumber);
        return;
      }

      const editBtn = e.target.closest('.edit-room-btn');
      if (editBtn) {
        const room = state.rooms.find((r) => r.id === editBtn.getAttribute('data-id'));
        if (room) openRoomModal(room);
        return;
      }

      const delBtn = e.target.closest('.del-room-btn');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        state.rooms = state.rooms.filter((r) => r.id !== id);
        saveState('Room deleted.');
      }
    });

    // Residents Actions
    els.openResidentModalBtn.addEventListener('click', () => openResidentModal(null));
    els.closeResidentModal.addEventListener('click', () => els.residentModal.classList.remove('open'));
    els.residentSearch.addEventListener('input', renderResidentsTable);
    els.residentStatusFilter.addEventListener('change', renderResidentsTable);

    els.residentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('res-id').value;
      const payload = {
        id: id || PGStore.uid('res'),
        name: document.getElementById('res-name').value.trim(),
        phone: document.getElementById('res-phone').value.trim(),
        roomNumber: document.getElementById('res-room').value.trim(),
        sharingType: document.getElementById('res-sharing').value,
        rent: Number(document.getElementById('res-rent').value) || 6500,
        joinDate: document.getElementById('res-join').value,
        occupation: document.getElementById('res-occupation').value.trim(),
        rentStatus: document.getElementById('res-status').value,
        notes: document.getElementById('res-notes').value.trim()
      };

      const idx = state.residents.findIndex((r) => r.id === payload.id);
      if (idx >= 0) state.residents[idx] = payload;
      else state.residents.unshift(payload);

      els.residentModal.classList.remove('open');
      saveState('Resident record saved.');
    });

    els.residentsTableBody.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('.toggle-rent-btn');
      if (toggleBtn) {
        const res = state.residents.find((r) => r.id === toggleBtn.getAttribute('data-id'));
        if (!res) return;
        const order = ['Paid', 'Pending', 'Overdue'];
        res.rentStatus = order[(order.indexOf(res.rentStatus) + 1) % order.length];
        saveState(res.name + ' rent status: ' + res.rentStatus);
        return;
      }

      const editBtn = e.target.closest('.edit-res-btn');
      if (editBtn) {
        const res = state.residents.find((r) => r.id === editBtn.getAttribute('data-id'));
        if (res) openResidentModal(res);
        return;
      }

      const delBtn = e.target.closest('.del-res-btn');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        state.residents = state.residents.filter((r) => r.id !== id);
        saveState('Resident removed.');
      }
    });

    // Inquiries Actions
    els.inquiryStatusFilter.addEventListener('change', renderInquiriesTable);

    els.inquiriesTableBody.addEventListener('change', (e) => {
      const sel = e.target.closest('.inq-status-select');
      if (!sel) return;
      const inq = state.inquiries.find((i) => i.id === sel.getAttribute('data-id'));
      if (!inq) return;
      inq.status = sel.value;
      saveState('Inquiry status updated to ' + sel.value);
    });

    els.inquiriesTableBody.addEventListener('click', (e) => {
      const convBtn = e.target.closest('.convert-inq-btn');
      if (convBtn) {
        const inq = state.inquiries.find((i) => i.id === convBtn.getAttribute('data-id'));
        if (!inq) return;
        inq.status = 'Converted';
        PGStore.save(state);
        renderAll();
        switchTab('residents');
        openResidentModal(null, inq);
        return;
      }

      const delBtn = e.target.closest('.del-inq-btn');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        state.inquiries = state.inquiries.filter((i) => i.id !== id);
        saveState('Inquiry deleted.');
      }
    });

    // Gallery Actions
    els.galleryAddForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('gal-title').value.trim();
      const category = document.getElementById('gal-category').value;
      const caption = document.getElementById('gal-caption').value.trim() || title;
      const fileInput = document.getElementById('gal-file');
      const urlInput = document.getElementById('gal-url').value.trim();

      let finalUrl = urlInput;
      if (fileInput.files && fileInput.files[0]) {
        try {
          finalUrl = await compressImageFile(fileInput.files[0]);
        } catch (err) {
          showToast('Could not process selected image file.');
          return;
        }
      }

      if (!finalUrl) {
        showToast('Please upload an image file or enter an image URL.');
        return;
      }

      state.gallery.unshift({
        id: PGStore.uid('gal'),
        title,
        category,
        url: finalUrl,
        caption
      });
      els.galleryAddForm.reset();
      saveState('Photo added to public gallery!');
    });

    els.adminGalleryGrid.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.del-gal-btn');
      if (!delBtn) return;
      const id = delBtn.getAttribute('data-id');
      state.gallery = state.gallery.filter((g) => g.id !== id);
      saveState('Photo removed from gallery.');
    });

    // Notices & Menu
    els.noticeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.notices.unshift({
        id: PGStore.uid('not'),
        title: document.getElementById('notice-title').value.trim(),
        message: document.getElementById('notice-msg').value.trim(),
        active: true,
        date: new Date().toISOString().slice(0, 10)
      });
      els.noticeForm.reset();
      saveState('Notice published to homepage.');
    });

    els.adminNoticesList.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('.toggle-notice-btn');
      if (toggleBtn) {
        const n = state.notices.find((x) => x.id === toggleBtn.getAttribute('data-id'));
        if (n) {
          n.active = !n.active;
          saveState(n.active ? 'Notice published.' : 'Notice hidden.');
        }
        return;
      }

      const delBtn = e.target.closest('.del-notice-btn');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        state.notices = state.notices.filter((n) => n.id !== id);
        saveState('Notice deleted.');
      }
    });

    els.saveMenuBtn.addEventListener('click', () => {
      document.querySelectorAll('.menu-input').forEach((inp) => {
        const idx = Number(inp.getAttribute('data-idx'));
        const meal = inp.getAttribute('data-meal');
        if (state.menu[idx]) state.menu[idx][meal] = inp.value.trim();
      });
      saveState('Weekly food menu updated on public website.');
    });

    // Settings & Backup
    els.settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.pgName = document.getElementById('set-pgname').value.trim();
      state.settings.wardenName = document.getElementById('set-warden').value.trim();
      state.settings.tagline = document.getElementById('set-tagline').value.trim();
      state.settings.address = document.getElementById('set-address').value.trim();
      state.settings.mapQuery = state.settings.address;
      state.settings.phone = document.getElementById('set-phone').value.trim();
      state.settings.whatsapp = document.getElementById('set-whatsapp').value.trim();
      state.settings.email = document.getElementById('set-email').value.trim();
      state.settings.visitingHours = document.getElementById('set-hours').value.trim();
      state.settings.adminUser = document.getElementById('set-admin-user').value.trim() || 'admin';
      state.settings.adminPass = document.getElementById('set-admin-pass').value || 'admin123';
      saveState('PG settings & admin credentials saved.');
    });

    els.exportJsonBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bagalur-cross-pg-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON downloaded.');
    });

    els.importJsonInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed.rooms || !parsed.settings) throw new Error('Invalid backup format');
          state = parsed;
          saveState('Backup restored successfully!');
        } catch (err) {
          showToast('Invalid JSON backup file.');
        }
      };
      reader.readAsText(file);
    });

    els.resetDemoBtn.addEventListener('click', () => {
      if (confirm('Reset all rooms, residents, inquiries, gallery, and settings to default demo data?')) {
        state = PGStore.reset();
        renderAll();
        showToast('Reset to default demo data.');
      }
    });

    window.addEventListener('storage', (e) => {
      if (e.key === PGStore.STORAGE_KEY) {
        state = PGStore.load();
        if (PGStore.isAdminLoggedIn()) renderAll();
      }
    });
  }

  bindEvents();
  syncAuthView();
})();
