'use strict';

/* ═══════════════════════════════════════════════════════════════
   ContactHub — Vanilla JS Application
   ═══════════════════════════════════════════════════════════════ */

const STORAGE_KEY = 'contacthub_contacts';

// ─── DATA LAYER ──────────────────────────────────────────────────────────────

function loadContacts() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveContacts(contacts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 5);
}

function getInitials(name) {
  return (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(function (w) { return w.charAt(0).toUpperCase(); })
    .join('');
}

function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ─── RENDER ORCHESTRATOR ─────────────────────────────────────────────────────

function renderAll() {
  var filter = document.getElementById('search-input').value.trim();
  renderContacts(filter);
  renderFavorites();
  renderEmergency();
  updateStats();
}

// ─── RENDER: ALL CONTACTS ─────────────────────────────────────────────────────

function renderContacts(filter) {
  if (filter === undefined) filter = '';
  var contacts = loadContacts();
  var grid      = document.getElementById('contacts-grid');
  var emptyState = document.getElementById('empty-state');

  var list = contacts;
  if (filter) {
    var q = filter.toLowerCase();
    list = contacts.filter(function (c) {
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    });
  }

  if (list.length === 0) {
    grid.innerHTML = '';
    emptyState.style.display = 'flex';
  } else {
    emptyState.style.display = 'none';
    grid.innerHTML = list.map(buildCardHTML).join('');
  }
}

// ─── RENDER: FAVORITES ────────────────────────────────────────────────────────

function renderFavorites() {
  var contacts = loadContacts();
  var grid     = document.getElementById('favorites-grid');
  var noFav    = document.getElementById('no-favorites');
  var favs     = contacts.filter(function (c) { return c.isFavorite; });

  if (favs.length === 0) {
    grid.innerHTML = '';
    noFav.style.display = 'block';
  } else {
    noFav.style.display = 'none';
    grid.innerHTML = favs.map(buildMiniCardHTML).join('');
  }
}

// ─── RENDER: EMERGENCY ────────────────────────────────────────────────────────

function renderEmergency() {
  var contacts = loadContacts();
  var grid     = document.getElementById('emergency-grid');
  var noEmg    = document.getElementById('no-emergency');
  var emgList  = contacts.filter(function (c) { return c.isEmergency; });

  if (emgList.length === 0) {
    grid.innerHTML = '';
    noEmg.style.display = 'block';
  } else {
    noEmg.style.display = 'none';
    grid.innerHTML = emgList.map(buildMiniCardHTML).join('');
  }
}

// ─── RENDER: STATS ────────────────────────────────────────────────────────────

function updateStats() {
  var contacts = loadContacts();
  document.getElementById('total-count').textContent     = contacts.length;
  document.getElementById('favorites-count').textContent = contacts.filter(function (c) { return c.isFavorite; }).length;
  document.getElementById('emergency-count').textContent = contacts.filter(function (c) { return c.isEmergency; }).length;
  document.getElementById('contacts-subtitle').textContent =
    'Manage and organize your ' + contacts.length + ' contacts';
}

// ─── CARD HTML BUILDERS ───────────────────────────────────────────────────────

function buildCardHTML(contact) {
  var avatar = contact.photo
    ? '<img src="' + contact.photo + '" class="avatar-img-card" alt="' + escapeHTML(contact.name) + '">'
    : '<div class="avatar-initials">' + escapeHTML(getInitials(contact.name)) + '</div>';

  var emailBtn = contact.email
    ? '<a href="mailto:' + escapeHTML(contact.email) + '" class="action-btn email-btn" title="Send Email">' +
      '<i class="fa-solid fa-envelope"></i></a>'
    : '';

  var groupBadge = contact.group
    ? '<div class="card-badges"><span class="badge badge-group">' + escapeHTML(contact.group) + '</span></div>'
    : '';

  var favActive = contact.isFavorite ? ' active' : '';
  var emgActive = contact.isEmergency ? ' active' : '';

  return (
    '<div class="contact-card" data-id="' + contact.id + '">' +
      '<div class="card-top">' +
        avatar +
        '<div class="card-info">' +
          '<h4>' + escapeHTML(contact.name) + '</h4>' +
          '<p>' +
            '<i class="fa-solid fa-phone" style="color:#3B82F6;font-size:11px;"></i> ' +
            escapeHTML(contact.phone) +
          '</p>' +
          groupBadge +
        '</div>' +
      '</div>' +
      '<div class="card-actions">' +
        '<a href="tel:' + escapeHTML(contact.phone) + '" class="action-btn call-btn" title="Call">' +
          '<i class="fa-solid fa-phone"></i>' +
        '</a>' +
        '<div class="card-actions-right">' +
          emailBtn +
          '<button class="action-btn fav-btn' + favActive + '" title="Toggle Favorite">' +
            '<i class="fa-solid fa-star"></i>' +
          '</button>' +
          '<button class="action-btn emg-btn' + emgActive + '" title="Toggle Emergency">' +
            '<i class="fa-solid fa-heart-pulse"></i>' +
          '</button>' +
          '<button class="action-btn edit-btn" title="Edit Contact">' +
            '<i class="fa-solid fa-pen"></i>' +
          '</button>' +
          '<button class="action-btn del-btn" title="Delete Contact">' +
            '<i class="fa-solid fa-trash"></i>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

function buildMiniCardHTML(contact) {
  var avatar = contact.photo
    ? '<img src="' + contact.photo + '" class="mini-avatar" alt="' + escapeHTML(contact.name) + '">'
    : '<div class="mini-avatar-initials">' + escapeHTML(getInitials(contact.name)) + '</div>';

  return (
    '<div class="mini-card" data-id="' + contact.id + '">' +
      avatar +
      '<div class="mini-card-info">' +
        '<h4>' + escapeHTML(contact.name) + '</h4>' +
        '<p>' + escapeHTML(contact.phone) + '</p>' +
      '</div>' +
      '<a href="tel:' + escapeHTML(contact.phone) + '" class="action-btn call-btn" title="Call">' +
        '<i class="fa-solid fa-phone"></i>' +
      '</a>' +
    '</div>'
  );
}

// ─── MODAL: OPEN / CLOSE ─────────────────────────────────────────────────────

function openAddModal() {
  document.getElementById('contact-form').reset();
  document.getElementById('modal-title').textContent = 'Add New Contact';
  document.getElementById('save-btn').innerHTML = '<i class="fa-solid fa-check"></i> Save Contact';
  document.getElementById('edit-id').value = '';
  document.getElementById('photo-data').value = '';
  resetAvatar();
  clearAllErrors();
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function openEditModal(id) {
  var contacts = loadContacts();
  var contact  = contacts.find(function (c) { return c.id === id; });
  if (!contact) return;

  document.getElementById('modal-title').textContent = 'Edit Contact';
  document.getElementById('save-btn').innerHTML = '<i class="fa-solid fa-check"></i> Update Contact';
  document.getElementById('edit-id').value = id;

  document.getElementById('input-name').value    = contact.name    || '';
  document.getElementById('input-phone').value   = contact.phone   || '';
  document.getElementById('input-email').value   = contact.email   || '';
  document.getElementById('input-address').value = contact.address || '';
  document.getElementById('input-group').value   = contact.group   || '';
  document.getElementById('input-notes').value   = contact.notes   || '';
  document.getElementById('check-favorite').checked  = contact.isFavorite  || false;
  document.getElementById('check-emergency').checked = contact.isEmergency || false;
  document.getElementById('photo-data').value = contact.photo || '';

  if (contact.photo) {
    document.getElementById('avatar-img').src            = contact.photo;
    document.getElementById('avatar-img').style.display  = 'block';
    document.getElementById('avatar-default').style.display = 'none';
  } else {
    resetAvatar();
  }

  clearAllErrors();
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('contact-form').reset();
  clearAllErrors();
  resetAvatar();
  document.body.style.overflow = '';
}

function resetAvatar() {
  document.getElementById('avatar-img').style.display     = 'none';
  document.getElementById('avatar-img').src               = '';
  document.getElementById('avatar-default').style.display = 'flex';
}

// ─── VALIDATION ──────────────────────────────────────────────────────────────

function validateForm() {
  var valid = true;

  var name  = document.getElementById('input-name').value.trim();
  var phone = document.getElementById('input-phone').value.trim();
  var email = document.getElementById('input-email').value.trim();

  // Name: English + Arabic letters and spaces, 2-50 characters
  if (!/^[a-zA-Z؀-ۿ\s]{2,50}$/.test(name)) {
    showError('error-name', 'input-name');
    valid = false;
  } else {
    hideError('error-name', 'input-name');
  }

  // Phone: Egyptian numbers (010/011/012/015 + 8 digits)
  if (!/^(010|011|012|015)\d{8}$/.test(phone)) {
    showError('error-phone', 'input-phone');
    valid = false;
  } else {
    hideError('error-phone', 'input-phone');
  }

  // Email: optional, but must be valid if provided
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('error-email', 'input-email');
    valid = false;
  } else {
    hideError('error-email', 'input-email');
  }

  return valid;
}

function showError(errorId, inputId) {
  document.getElementById(errorId).style.display = 'block';
  document.getElementById(inputId).classList.add('input-error');
}

function hideError(errorId, inputId) {
  document.getElementById(errorId).style.display = 'none';
  document.getElementById(inputId).classList.remove('input-error');
}

function clearAllErrors() {
  hideError('error-name',  'input-name');
  hideError('error-phone', 'input-phone');
  hideError('error-email', 'input-email');
}

// ─── LIVE VALIDATION ─────────────────────────────────────────────────────────

function setupLiveValidation() {
  document.getElementById('input-name').addEventListener('input', function () {
    var val = this.value.trim();
    if (val.length >= 2 && /^[a-zA-Z؀-ۿ\s]{2,50}$/.test(val)) {
      hideError('error-name', 'input-name');
    }
  });

  document.getElementById('input-phone').addEventListener('input', function () {
    if (/^(010|011|012|015)\d{8}$/.test(this.value.trim())) {
      hideError('error-phone', 'input-phone');
    }
  });

  document.getElementById('input-email').addEventListener('input', function () {
    var val = this.value.trim();
    if (!val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      hideError('error-email', 'input-email');
    }
  });
}

// ─── FORM SUBMIT ─────────────────────────────────────────────────────────────

function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  var contacts = loadContacts();
  var editId   = document.getElementById('edit-id').value.trim();

  var contactData = {
    name:        document.getElementById('input-name').value.trim(),
    phone:       document.getElementById('input-phone').value.trim(),
    email:       document.getElementById('input-email').value.trim(),
    address:     document.getElementById('input-address').value.trim(),
    group:       document.getElementById('input-group').value,
    notes:       document.getElementById('input-notes').value.trim(),
    isFavorite:  document.getElementById('check-favorite').checked,
    isEmergency: document.getElementById('check-emergency').checked,
    photo:       document.getElementById('photo-data').value || null,
  };

  if (editId) {
    var idx = contacts.findIndex(function (c) { return c.id === editId; });
    if (idx !== -1) {
      contacts[idx] = Object.assign({}, contacts[idx], contactData);
      saveContacts(contacts);
      closeModal();
      renderAll();
      Swal.fire({
        icon: 'success',
        title: 'Contact Updated!',
        text: 'Contact has been updated successfully.',
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    }
  } else {
    var newContact = Object.assign({
      id:        generateId(),
      createdAt: new Date().toISOString(),
    }, contactData);
    contacts.push(newContact);
    saveContacts(contacts);
    closeModal();
    renderAll();
    Swal.fire({
      icon: 'success',
      title: 'Contact Added!',
      text: 'New contact has been saved successfully.',
      timer: 2000,
      timerProgressBar: true,
      showConfirmButton: false,
      background: '#fff',
      iconColor: '#7C3AED',
    });
  }
}

// ─── PHOTO UPLOAD ─────────────────────────────────────────────────────────────

function handlePhotoUpload(e) {
  var file = e.target.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function (ev) {
    var result = ev.target.result;
    document.getElementById('avatar-img').src            = result;
    document.getElementById('avatar-img').style.display  = 'block';
    document.getElementById('avatar-default').style.display = 'none';
    document.getElementById('photo-data').value = result;
  };
  reader.readAsDataURL(file);
}

// ─── TOGGLE FAVORITE / EMERGENCY ─────────────────────────────────────────────

function toggleFavorite(id) {
  var contacts = loadContacts();
  var idx = contacts.findIndex(function (c) { return c.id === id; });
  if (idx === -1) return;
  contacts[idx].isFavorite = !contacts[idx].isFavorite;
  saveContacts(contacts);
  renderAll();
}

function toggleEmergency(id) {
  var contacts = loadContacts();
  var idx = contacts.findIndex(function (c) { return c.id === id; });
  if (idx === -1) return;
  contacts[idx].isEmergency = !contacts[idx].isEmergency;
  saveContacts(contacts);
  renderAll();
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

function deleteContact(id) {
  Swal.fire({
    title: 'Delete Contact?',
    text: 'Are you sure? This action cannot be undone.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#EF4444',
    cancelButtonColor: '#6B7280',
    confirmButtonText: '<i class="fa-solid fa-trash"></i> Yes, Delete',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    customClass: {
      popup: 'swal-popup-rounded',
    },
  }).then(function (result) {
    if (result.isConfirmed) {
      var contacts = loadContacts().filter(function (c) { return c.id !== id; });
      saveContacts(contacts);
      renderAll();
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Contact has been removed.',
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    }
  });
}

// ─── EVENT DELEGATION ─────────────────────────────────────────────────────────

function attachGridEvents(grid) {
  grid.addEventListener('click', function (e) {
    var btn  = e.target.closest('.fav-btn, .emg-btn, .edit-btn, .del-btn');
    if (!btn) return;

    var card = btn.closest('[data-id]');
    if (!card) return;
    var id = card.dataset.id;

    if      (btn.classList.contains('fav-btn'))  toggleFavorite(id);
    else if (btn.classList.contains('emg-btn'))  toggleEmergency(id);
    else if (btn.classList.contains('edit-btn')) openEditModal(id);
    else if (btn.classList.contains('del-btn'))  deleteContact(id);
  });
}

// ─── INIT ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function () {

  // Initial render
  renderAll();

  // Add Contact button
  document.getElementById('add-contact-btn').addEventListener('click', openAddModal);

  // Close modal — X button
  document.getElementById('close-modal').addEventListener('click', closeModal);

  // Close modal — Cancel button
  document.getElementById('cancel-btn').addEventListener('click', closeModal);

  // Close modal — click on overlay backdrop
  document.getElementById('modal-overlay').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
  });

  // Close modal — Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var overlay = document.getElementById('modal-overlay');
      if (!overlay.classList.contains('hidden')) closeModal();
    }
  });

  // Form submit
  document.getElementById('contact-form').addEventListener('submit', handleFormSubmit);

  // Photo upload
  document.getElementById('photo-input').addEventListener('change', handlePhotoUpload);

  // Search input
  document.getElementById('search-input').addEventListener('input', function () {
    renderContacts(this.value.trim());
  });

  // Event delegation — all three grids
  attachGridEvents(document.getElementById('contacts-grid'));
  attachGridEvents(document.getElementById('favorites-grid'));
  attachGridEvents(document.getElementById('emergency-grid'));

  // Live validation feedback
  setupLiveValidation();
});
