/**
 * Public Website Controller for PG for Gents · Bagalur Cross
 */
(function () {
  'use strict';

  let state = PGStore.load();
  let roomFilter = 'all';
  let galleryCategory = 'all';

  const els = {
    navPgName: document.getElementById('nav-pg-name'),
    navVacantText: document.getElementById('nav-vacant-text'),
    heroTagline: document.getElementById('hero-tagline'),
    heroAddress: document.getElementById('hero-address'),
    heroCallBtn: document.getElementById('hero-call-btn'),
    heroMinRent: document.getElementById('hero-min-rent'),
    heroVacantCount: document.getElementById('hero-vacant-count'),
    noticesSection: document.getElementById('notices-section'),
    noticesGrid: document.getElementById('notices-grid'),
    roomsGrid: document.getElementById('rooms-grid'),
    roomFilters: document.getElementById('room-filters'),
    menuGrid: document.getElementById('menu-grid'),
    galleryGrid: document.getElementById('gallery-grid'),
    galleryFilters: document.getElementById('gallery-filters'),
    contactAddress: document.getElementById('contact-address'),
    contactWarden: document.getElementById('contact-warden'),
    contactHours: document.getElementById('contact-hours'),
    mapsLink: document.getElementById('maps-link'),
    whatsappLink: document.getElementById('whatsapp-link'),
    copyAddressBtn: document.getElementById('copy-address-btn'),
    footerPgName: document.getElementById('footer-pg-name'),
    footerAddress: document.getElementById('footer-address'),
    footerPhone: document.getElementById('footer-phone'),
    footerEmail: document.getElementById('footer-email'),
    inquiryForm: document.getElementById('inquiry-form'),
    inqSharing: document.getElementById('inq-sharing'),
    inqDate: document.getElementById('inq-date'),
    lightboxModal: document.getElementById('lightbox-modal'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxTitle: document.getElementById('lightbox-title'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    lightboxCat: document.getElementById('lightbox-cat'),
    lightboxClose: document.getElementById('lightbox-close'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    navLinks: document.getElementById('nav-links'),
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

  function renderSettingsAndStats() {
    const s = state.settings;
    els.navPgName.textContent = s.pgName;
    els.heroTagline.textContent = s.tagline;
    els.heroAddress.textContent = s.address;
    els.contactAddress.textContent = s.address;
    els.contactWarden.textContent = s.wardenName;
    els.contactHours.textContent = s.visitingHours;
    els.footerPgName.textContent = s.pgName;
    els.footerAddress.textContent = s.address;
    els.footerPhone.textContent = s.phone;
    els.footerEmail.textContent = s.email;

    const cleanTel = s.phone.replace(/[^+\d]/g, '');
    els.heroCallBtn.href = 'tel:' + cleanTel;
    els.whatsappLink.href = 'https://wa.me/' + (s.whatsapp || cleanTel.replace('+', ''));
    els.mapsLink.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.mapQuery || s.address);

    const totalVacant = state.rooms.reduce((sum, r) => sum + Math.max(0, (Number(r.totalBeds) || 0) - (Number(r.occupiedBeds) || 0)), 0);
    const rents = state.rooms.map((r) => Number(r.rent) || 0).filter((n) => n > 0);
    const minRent = rents.length ? Math.min.apply(null, rents) : 5800;

    els.navVacantText.textContent = totalVacant > 0 ? totalVacant + ' Beds Available' : 'Waitlist Open';
    els.heroVacantCount.textContent = totalVacant + (totalVacant === 1 ? ' Bed' : ' Beds');
    els.heroMinRent.textContent = PGStore.formatINR(minRent) + '/mo';
  }

  function renderNotices() {
    const active = state.notices.filter((n) => n.active);
    if (!active.length) {
      els.noticesSection.style.display = 'none';
      return;
    }
    els.noticesSection.style.display = 'block';
    els.noticesGrid.innerHTML = active.map((n) => `
      <div class="notice-card">
        <span class="notice-badge">Update</span>
        <div>
          <h4>${escapeHtml(n.title)}</h4>
          <p>${escapeHtml(n.message)}</p>
        </div>
      </div>
    `).join('');
  }

  function renderRooms() {
    const filtered = state.rooms.filter((r) => {
      const vacant = Math.max(0, (Number(r.totalBeds) || 0) - (Number(r.occupiedBeds) || 0));
      if (roomFilter === 'available') return vacant > 0;
      if (roomFilter !== 'all') return String(r.sharingCode) === roomFilter;
      return true;
    });

    if (!filtered.length) {
      els.roomsGrid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;">No rooms match this filter right now. Check All Rooms or contact the warden.</p>';
      return;
    }

    els.roomsGrid.innerHTML = filtered.map((r) => {
      const total = Number(r.totalBeds) || 0;
      const occ = Math.min(total, Math.max(0, Number(r.occupiedBeds) || 0));
      const vacant = Math.max(0, total - occ);
      const pct = total > 0 ? Math.round((occ / total) * 100) : 0;
      const tags = Array.isArray(r.features) ? r.features : [];

      return `
        <article class="room-card">
          <div class="room-media">
            <img src="${escapeHtml(r.image || 'assets/images/room-double.svg')}" alt="${escapeHtml(r.sharingType)}" />
            <span class="room-badge">${escapeHtml(r.sharingType)}</span>
            <span class="vacancy-badge ${vacant > 0 ? 'vacancy-open' : 'vacancy-full'}">
              ${vacant > 0 ? vacant + ' Bed' + (vacant > 1 ? 's' : '') + ' Open' : 'Currently Full'}
            </span>
          </div>
          <div class="room-body">
            <div class="room-title-row">
              <h3>Room ${escapeHtml(r.roomNumber)}</h3>
              <span class="room-floor">${escapeHtml(r.floor)}</span>
            </div>
            <div class="room-price">
              <strong>${PGStore.formatINR(r.rent)}</strong>
              <span>/ bed per month</span>
            </div>
            <p class="room-desc">${escapeHtml(r.description)}</p>
            <div class="bed-meter">
              <div class="bed-meter-label">
                <span>Occupancy: ${occ} / ${total} beds</span>
                <span>${vacant} vacant</span>
              </div>
              <div class="bed-meter-track">
                <div class="bed-meter-fill" style="width:${pct}%;background:${vacant > 0 ? 'var(--emerald)' : 'var(--rose)'};"></div>
              </div>
            </div>
            <div class="room-tags">
              ${tags.slice(0, 4).map((t) => `<span>${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="room-footer">
              <span class="deposit-note">Deposit: ${PGStore.formatINR(r.deposit)}</span>
              <button type="button" class="btn btn-primary btn-sm book-room-btn" data-sharing="${escapeHtml(r.sharingType)}">
                ${vacant > 0 ? 'Book / Enquire' : 'Join Waitlist'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    els.roomsGrid.querySelectorAll('.book-room-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sharing = btn.getAttribute('data-sharing');
        if (els.inqSharing) {
          els.inqSharing.value = sharing;
        }
        document.getElementById('book-visit').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.getElementById('inq-name').focus(), 400);
        showToast('Selected ' + sharing + ' — fill your details to request a bed!');
      });
    });
  }

  function renderMenu() {
    els.menuGrid.innerHTML = state.menu.map((item) => `
      <div class="menu-card">
        <h4>
          <span>${escapeHtml(item.day)}</span>
          <span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">3 Meals</span>
        </h4>
        <div class="menu-row">
          <span class="menu-meal">Breakfast</span>
          <span>${escapeHtml(item.breakfast)}</span>
        </div>
        <div class="menu-row">
          <span class="menu-meal">Lunch</span>
          <span>${escapeHtml(item.lunch)}</span>
        </div>
        <div class="menu-row">
          <span class="menu-meal">Dinner</span>
          <span>${escapeHtml(item.dinner)}</span>
        </div>
      </div>
    `).join('');
  }

  function renderGallery() {
    const items = state.gallery.filter((g) => galleryCategory === 'all' || g.category === galleryCategory);
    if (!items.length) {
      els.galleryGrid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;">No photos in this category yet. Upload photos via the Admin Portal.</p>';
      return;
    }

    els.galleryGrid.innerHTML = items.map((g) => `
      <div class="gallery-item" data-gal-id="${escapeHtml(g.id)}">
        <div class="gallery-thumb">
          <img src="${escapeHtml(g.url)}" alt="${escapeHtml(g.title)}" loading="lazy" />
        </div>
        <div class="gallery-caption">
          <span class="gallery-cat">${escapeHtml(g.category)}</span>
          <h4>${escapeHtml(g.title)}</h4>
          <p>${escapeHtml(g.caption)}</p>
        </div>
      </div>
    `).join('');

    els.galleryGrid.querySelectorAll('.gallery-item').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-gal-id');
        const photo = state.gallery.find((x) => x.id === id);
        if (!photo) return;
        els.lightboxImg.src = photo.url;
        els.lightboxImg.alt = photo.title;
        els.lightboxTitle.textContent = photo.title;
        els.lightboxCaption.textContent = photo.caption;
        els.lightboxCat.textContent = photo.category;
        els.lightboxModal.classList.add('open');
      });
    });
  }

  function bindEvents() {
    els.roomFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      roomFilter = btn.getAttribute('data-filter');
      els.roomFilters.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderRooms();
    });

    els.galleryFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      galleryCategory = btn.getAttribute('data-category');
      els.galleryFilters.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderGallery();
    });

    els.copyAddressBtn.addEventListener('click', () => {
      const addr = state.settings.address;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => showToast('PG address copied to clipboard!')).catch(() => showToast(addr));
      } else {
        showToast(addr);
      }
    });

    els.inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inq-name').value.trim();
      const phone = document.getElementById('inq-phone').value.trim();
      const sharingType = els.inqSharing.value;
      const moveInDate = els.inqDate.value || new Date().toISOString().slice(0, 10);
      const occupation = document.getElementById('inq-occupation').value;
      const message = document.getElementById('inq-message').value.trim();

      if (!name || !phone) {
        showToast('Please enter your name and phone number.');
        return;
      }

      const freshState = PGStore.load();
      freshState.inquiries.unshift({
        id: PGStore.uid('inq'),
        name,
        phone,
        sharingType,
        moveInDate,
        occupation,
        message: message || 'Requested room availability & visit.',
        status: 'New',
        createdAt: new Date().toISOString()
      });
      PGStore.save(freshState);
      state = freshState;

      els.inquiryForm.reset();
      showToast('Enquiry submitted! Our warden will contact you shortly.');
    });

    els.lightboxClose.addEventListener('click', () => els.lightboxModal.classList.remove('open'));
    els.lightboxModal.addEventListener('click', (e) => {
      if (e.target === els.lightboxModal) els.lightboxModal.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') els.lightboxModal.classList.remove('open');
    });

    els.mobileMenuBtn.addEventListener('click', () => {
      els.navLinks.classList.toggle('open');
    });
    els.navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => els.navLinks.classList.remove('open'));
    });

    // Live sync when Admin edits data in another tab
    window.addEventListener('storage', (e) => {
      if (e.key === PGStore.STORAGE_KEY) {
        state = PGStore.load();
        renderAll();
      }
    });
  }

  function renderAll() {
    renderSettingsAndStats();
    renderNotices();
    renderRooms();
    renderMenu();
    renderGallery();
  }

  if (els.inqDate) {
    els.inqDate.value = new Date().toISOString().slice(0, 10);
  }

  bindEvents();
  renderAll();
})();
