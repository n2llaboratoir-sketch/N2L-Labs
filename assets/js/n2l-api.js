/* Liaison entre le site statique et le back-end N2L Labs (facultatif). */
(function () {
  'use strict';
  var API = String(window.N2L_API || '').replace(/\/$/, '');
  var EMAIL = window.N2L_CONTACT_EMAIL || 'n2l.laboratoir@gmail.com';
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function safeUrl(u) { return /^(https?:\/\/|\/|[\w\-.\/]+\.html)/i.test(u || '') ? u : ''; }

  /* --- Formulaire de contact (fonctionne aussi sans back-end : bascule sur e-mail) --- */
  document.querySelectorAll('form[data-n2l-contact]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type=submit]');
    function say(msg, kind) { status.textContent = msg; status.className = 'form-status ' + (kind || ''); }
    function viaMail(d) {
      var href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(d.subject || 'Message depuis le site N2L Labs') + '&body=' + encodeURIComponent(d.message + '\n\n— ' + d.name + ' (' + d.email + ')');
      say('Ton application e-mail va s’ouvrir pour envoyer le message.', 'ok'); window.location.href = href;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form), d = { name: f.get('name'), email: f.get('email'), subject: f.get('subject'), message: f.get('message'), website: f.get('website') };
      if (!API) return viaMail(d);
      btn.disabled = true; say('Envoi en cours…');
      fetch(API + '/api/public/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) { if (!r.ok) throw new Error(r.j.error || 'Erreur'); form.reset(); say('Merci ! Ton message a bien été envoyé.', 'ok'); })
        .catch(function (err) { say((err && err.message && err.message !== 'Failed to fetch' ? err.message : 'Le service est momentanément indisponible.') + ' Tu peux aussi écrire à ' + EMAIL + '.', 'bad'); })
        .then(function () { btn.disabled = false; });
    });
  });
  if (!API) return;

  /* --- Statistiques anonymes (ajoute ?notrack à l'adresse du site pour t'exclure) --- */
  if (/[?&]notrack\b/.test(location.search)) ls.set('n2l_no_track', '1');
  if (/[?&]track\b/.test(location.search)) ls.del('n2l_no_track');
  if (!ls.get('n2l_no_track') && navigator.doNotTrack !== '1') {
    var payload = JSON.stringify({ path: location.pathname });
    try { navigator.sendBeacon(API + '/api/public/track', new Blob([payload], { type: 'text/plain' })); }
    catch (e) { fetch(API + '/api/public/track', { method: 'POST', body: payload, keepalive: true, mode: 'no-cors' }).catch(function () {}); }
  }

  /* --- Annonce + projets --- */
  fetch(API + '/api/public/config').then(function (r) { return r.json(); }).then(function (c) {
    if (c.contactEmail) EMAIL = c.contactEmail;
    var b = c.banner; if (!b || !b.text) return;
    var key = 'n2l_banner_' + b.text.length + '_' + b.text.slice(0, 24);
    if (ss.get(key)) return;
    var bar = el('div', 'n2l-banner ' + (['info', 'success', 'warning'].indexOf(b.tone) > -1 ? b.tone : 'info'));
    var link = safeUrl(b.link), msg = link ? el('a', null, b.text) : el('span', null, b.text);
    if (link) { msg.href = link; msg.appendChild(el('span', 'arr', ' →')); }
    var x = el('button', 'n2l-banner-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer l’annonce');
    x.addEventListener('click', function () { ss.set(key, '1'); bar.remove(); });
    bar.appendChild(msg); bar.appendChild(x); document.body.insertBefore(bar, document.body.firstChild);
  }).catch(function () {});

  var list = document.querySelector('[data-n2l-projects]');
  if (list) fetch(API + '/api/public/projects').then(function (r) { return r.json(); }).then(function (items) {
    if (!Array.isArray(items) || !items.length) return;
    var labels = { dev: 'En développement', live: 'Disponible', beta: 'Bêta', soon: 'Bientôt' };
    list.textContent = '';
    items.forEach(function (p, i) {
      var url = safeUrl(p.url), card = el(url ? 'a' : 'article', 'card wip reveal in' + (url ? ' card-link' : ''));
      if (url) { card.href = url; card.style.flexDirection = 'row'; }
      card.appendChild(el('div', 'num', String(i + 1).padStart(2, '0')));
      var body = el('div'); if (p.category) body.appendChild(el('span', 'eyebrow', p.category));
      body.appendChild(el('h2', null, p.title)); if (p.summary) body.appendChild(el('p', null, p.summary));
      card.appendChild(body); card.appendChild(el('span', 'status ' + (labels[p.status] ? p.status : 'dev'), labels[p.status] || labels.dev));
      list.appendChild(card);
    });
  }).catch(function () {});
})();
