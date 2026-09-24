/**
 * Relink V1 — app logic
 *
 * Data source: change CONTACTS_URL to a live CardDAV/vCard URL later.
 * One-line config change — no other CardDAV auth is implemented in V1.
 */
const CONTACTS_URL = './contacts.vcf';

const $ = (sel, el = document) => el.querySelector(sel);

let contacts = [];

function initials(name) {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function waDigits(phone) {
  return (phone || '').replace(/\D/g, '');
}

/** Minimal vCard 3.0 parser for FN / TEL / EMAIL (unfolded lines). */
function parseVCard(text) {
  // Unfold: lines starting with space/tab continue previous
  const unfolded = text.replace(/\r\n|\r/g, '\n').replace(/\n[ \t]/g, '');
  const cards = [];
  let current = null;

  for (const rawLine of unfolded.split('\n')) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    const upper = line.toUpperCase();
    if (upper === 'BEGIN:VCARD') {
      current = { name: '', phones: [], emails: [] };
      continue;
    }
    if (upper === 'END:VCARD') {
      if (current && current.name) cards.push(current);
      current = null;
      continue;
    }
    if (!current) continue;

    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const left = line.slice(0, colon);
    let value = line.slice(colon + 1).trim();
    const prop = left.split(';')[0].toUpperCase();

    if (prop === 'FN') {
      current.name = value;
    } else if (prop === 'TEL') {
      value = value.replace(/^tel:/i, '');
      if (value) current.phones.push(value);
    } else if (prop === 'EMAIL') {
      if (value) current.emails.push(value);
    }
  }

  cards.sort((a, b) => a.name.localeCompare(b.name, 'it', { sensitivity: 'base' }));
  return cards;
}

function renderList(filter = '') {
  const list = $('#contact-list');
  const q = filter.trim().toLowerCase();
  const filtered = q
    ? contacts.filter((c) => {
        const hay = [c.name, ...c.phones, ...c.emails].join(' ').toLowerCase();
        return hay.includes(q);
      })
    : contacts;

  if (!filtered.length) {
    list.innerHTML = '';
    $('#empty').hidden = false;
    return;
  }
  $('#empty').hidden = true;
  list.innerHTML = filtered
    .map((c, i) => {
      const idx = contacts.indexOf(c);
      const phone = c.phones[0] || '';
      return `<li>
        <button type="button" class="contact-row" data-idx="${idx}" aria-label="${escapeHtml(c.name)}">
          <span class="avatar" aria-hidden="true">${escapeHtml(initials(c.name))}</span>
          <span class="contact-meta">
            <span class="name">${escapeHtml(c.name)}</span>
            <span class="phone">${escapeHtml(phone || 'Nessun numero')}</span>
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>
      </li>`;
    })
    .join('');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showDetail(idx) {
  const c = contacts[idx];
  if (!c) return;

  $('#list-view').classList.add('hidden');
  const detail = $('#detail');
  detail.classList.add('open');

  $('#detail-avatar').textContent = initials(c.name);
  $('#detail-name').textContent = c.name;

  const phonesHtml = c.phones.length
    ? c.phones.map((p) => `<p><strong>Telefono</strong>${escapeHtml(p)}</p>`).join('')
    : '<p><strong>Telefono</strong>—</p>';
  const emailsHtml = c.emails.length
    ? c.emails.map((e) => `<p><strong>Email</strong>${escapeHtml(e)}</p>`).join('')
    : '<p><strong>Email</strong>—</p>';
  $('#detail-fields').innerHTML = phonesHtml + emailsHtml;

  const phone = c.phones[0] || '';
  const email = c.emails[0] || '';
  const digits = waDigits(phone);

  const callBtn = $('#btn-call');
  const emailBtn = $('#btn-email');
  const waBtn = $('#btn-wa');

  if (phone) {
    callBtn.href = `tel:${phone.replace(/\s+/g, '')}`;
    callBtn.classList.remove('disabled');
  } else {
    callBtn.removeAttribute('href');
    callBtn.classList.add('disabled');
  }

  if (email) {
    emailBtn.href = `mailto:${email}`;
    emailBtn.classList.remove('disabled');
  } else {
    emailBtn.removeAttribute('href');
    emailBtn.classList.add('disabled');
  }

  if (digits) {
    waBtn.href = `https://wa.me/${digits}`;
    waBtn.classList.remove('disabled');
  } else {
    waBtn.removeAttribute('href');
    waBtn.classList.add('disabled');
  }

  history.pushState({ view: 'detail', idx }, '', '#contact');
}

function showList() {
  $('#detail').classList.remove('open');
  $('#list-view').classList.remove('hidden');
  if (location.hash) history.replaceState({ view: 'list' }, '', location.pathname + location.search);
}

async function loadContacts() {
  const status = $('#status');
  try {
    status.textContent = 'Caricamento contatti…';
    const res = await fetch(CONTACTS_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    contacts = parseVCard(text);
    status.textContent = `${contacts.length} contatti`;
    renderList($('#search').value);
  } catch (err) {
    console.error(err);
    status.textContent = 'Impossibile caricare i contatti.';
    $('#empty').hidden = false;
    $('#empty').textContent = 'Errore nel caricamento. Controlla CONTACTS_URL in app.js.';
  }
}

function init() {
  $('#search').addEventListener('input', (e) => renderList(e.target.value));

  $('#contact-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.contact-row');
    if (!btn) return;
    showDetail(Number(btn.dataset.idx));
  });

  $('#btn-back').addEventListener('click', () => {
    showList();
  });

  window.addEventListener('popstate', () => showList());

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('SW registration failed', err);
    });
  }

  loadContacts();
}

document.addEventListener('DOMContentLoaded', init);
