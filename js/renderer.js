/* Motor compartido (sitio público y /admin): dibuja todo desde data/content.json.
   Lee window.BASE_PATH ('./' en la raíz, '../' en /admin). */
(function () {
  const B = window.BASE_PATH || './';
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = (o, p) => (p ? p.split('.').reduce((a, k) => a?.[k], o) : o);
  const set = (o, p, v) => { const k = p.split('.'), l = k.pop(); get(o, k.join('.'))[l] = v; };
  const safe = (u) => (/^(https?:|mailto:|#)/.test(u || '') ? u : '#');
  /* Copia de respaldo: se usa solo si falla el fetch de data/content.json (mantenela igual al JSON) */
  const DEFAULT_CONTENT = {
    "meta": {
      "title": "Franco Sánchez | DJ Indie Dance | Press Kit"
    },
    "hero": {
      "name1": "Franco",
      "name2": "Sánchez",
      "tag": "Indie Dance oscuro. Groove pesado. Drops bien marcados.",
      "lead": "DJ de General Roca, con base en el Alto Valle.",
      "btn1": "Escuchar",
      "btn2": "Contratar",
      "photo": {
        "src": "assets/hero.jpg",
        "alt": "Retrato de Franco Sánchez",
        "pos": 0
      }
    },
    "bio": {
      "kicker": "Bio",
      "title": "Bio",
      "paragraphs": [
        "Franco Sánchez es un DJ de General Roca, con base en el Alto Valle, con un sonido centrado en el Indie Dance oscuro, groove pesado y drops bien marcados.",
        "También incursiona en el Progressive House y el Melodic Techno, aunque su identidad se apoya principalmente en ritmos oscuros, sonidos profundos y una fuerte presencia del groove.",
        "Ha sumado experiencias en clubes del Alto Valle y presentaciones como invitado, además de experiencias en Buenos Aires Capital. Ha trabajado junto a productoras como Black Beat, Natural Swing, B2B Sessions y One More, y ha compartido cabina con artistas como Martin Angrissano, Caitto, Gueva, Mayro y Nicolás Van Orton.",
        "Su propuesta busca un balance entre groove, energía y una estética underground, consolidando una identidad propia dentro de la escena regional."
      ],
      "photo": {
        "src": "assets/bio.jpg",
        "alt": "Franco Sánchez mezclando en un club",
        "pos": 40
      },
      "facts": [
        {
          "k": "Sonido",
          "v": "Indie Dance oscuro"
        },
        {
          "k": "También toca",
          "v": "Progressive House y Melodic Techno"
        },
        {
          "k": "Base",
          "v": "General Roca, Alto Valle"
        },
        {
          "k": "Presentaciones",
          "v": "Clubes del Alto Valle y Buenos Aires Capital"
        }
      ],
      "productorasTitle": "Productoras con las que trabajó",
      "productoras": [
        "Black Beat",
        "Natural Swing",
        "B2B Sessions",
        "One More"
      ],
      "lineupTitle": "Compartió cabina con",
      "lineup": [
        "Martin Angrissano",
        "Caitto",
        "Gueva",
        "Mayro",
        "Nicolás Van Orton"
      ]
    },
    "soundcloud": {
      "kicker": "Audio",
      "title": "SoundCloud",
      "sub": "Sets y producciones de Franco, directo desde su perfil.",
      "url": "https://soundcloud.com/franco-sanchez-24",
      "cardTitle": "Franco Sánchez en SoundCloud",
      "cardText": "Escuchá todos sus sets y temas.",
      "btn": "Abrir perfil"
    },
    "videos": {
      "kicker": "Live",
      "title": "Videos",
      "sub": "Franco en cabina. Tocá el video para reproducirlo.",
      "items": [
        {
          "type": "youtube",
          "id": "_tayvW2OtJo",
          "short": true
        },
        {
          "type": "youtube",
          "id": "ulpDMl9_QSM",
          "short": true
        }
      ]
    },
    "canales": {
      "kicker": "Canales",
      "title": "Producciones en otros canales",
      "sub": "Sus sets y producciones, subidos por las productoras con las que trabajó.",
      "cardText": "Sets y producciones de Franco en su canal.",
      "items": [
        {
          "nombre": "Natural Swing",
          "link": ""
        },
        {
          "nombre": "Black Beat",
          "link": ""
        },
        {
          "nombre": "B2B Sessions",
          "link": ""
        },
        {
          "nombre": "One More",
          "link": ""
        }
      ]
    },
    "fotos": {
      "kicker": "Press",
      "title": "Fotos",
      "sub": "En cabina. Tocá una foto para verla en grande.",
      "items": [
        {
          "src": "assets/g-pantallas.jpg",
          "alt": "Franco Sánchez en cabina con su nombre en las pantallas",
          "pos": 50
        },
        {
          "src": "assets/g-verde.jpg",
          "alt": "Franco Sánchez mezclando con luz verde",
          "pos": 50
        },
        {
          "src": "assets/g-azul.jpg",
          "alt": "Franco Sánchez en cabina con luces azules",
          "pos": 50
        },
        {
          "src": "assets/g-exterior.jpg",
          "alt": "Franco Sánchez mezclando al aire libre de noche",
          "pos": 42
        }
      ]
    },
    "contacto": {
      "kicker": "Booking",
      "title": "Contacto",
      "sub": "Fechas, colaboraciones y prensa.",
      "email": "fsanchezbooking@gmail.com",
      "btnMail": "Escribir por mail",
      "instagram": "https://www.instagram.com/frsanchez_/",
      "instagramLabel": "Instagram @frsanchez_",
      "btnSc": "SoundCloud"
    },
    "footer": "© 2026 Franco Sánchez"
  };

  const IDS = ['bio', 'soundcloud', 'videos', 'canales', 'fotos', 'contacto'];

  /** Link de YouTube (normal, Shorts, youtu.be) o reel de Instagram -> {type, id} */
  function parseVideo(u) {
    u = (u || '').trim();
    let m = u.match(/(?:youtube\.com\/(?:shorts|embed|live)\/|youtu\.be\/|[?&]v=)([\w-]{11})/);
    if (m) return { type: 'youtube', id: m[1], short: /\/shorts\//.test(u) };
    m = u.match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/);
    if (m) return { type: 'instagram', id: m[1] };
    return /^[\w-]{11}$/.test(u) ? { type: 'youtube', id: u, short: true } : null;
  }

  const Site = {
    base: B, DEFAULT: DEFAULT_CONTENT, data: null, pending: {}, edit: false, after: null, get, set, parseVideo,

    /** Ruta de imagen: siempre relativa a la raíz en el JSON, acá se le antepone BASE_PATH */
    src(p) { return this.pending[p] || (/^(https?:|data:)/.test(p) ? p : B + p); },

    async load() {
      try {
        const r = await fetch(B + 'data/content.json?v=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        this.data = await r.json();
      } catch (e) {
        console.error('No se pudo leer data/content.json, uso el contenido por defecto:', e);
        this.data = structuredClone(DEFAULT_CONTENT);
      }
    },

    mount() { this.render(); this.ui(); if (this.after) this.after(); },

    render() {
      const S = this, d = this.data, N = (v) => esc(JSON.stringify(v));
      const T = (p, tag = 'span', c = '') => `<${tag}${c ? ` class="${c}"` : ''} data-path="${p}">${esc(get(d, p))}</${tag}>`;
      const ph = (p, c) => { const o = get(d, p); return `<div class="${c}" data-photo="${p}"><img src="${esc(S.src(o.src))}" alt="${esc(o.alt)}" style="object-position:center ${o.pos}%"></div>`; };
      const head = (k) => `<p class="kicker">${T(k + '.kicker')}</p>${T(k + '.title', 'h2')}` + (d[k].sub !== undefined ? T(k + '.sub', 'p', 'section__sub') : '');
      const sec = (k, body, c = '') => `<section id="${k}" class="section ${c}"><div class="container">${head(k)}${body}</div></section>`;
      const list = (p, cls, tag, make, add) => `<${tag} class="${cls}" data-list="${p}"${add ? ` data-new="${N(add)}"` : ''}>${get(d, p).map(make).join('')}</${tag}>`;

      const vid = (v, i) => {
        const yt = v.type === 'youtube';
        const url = yt ? `https://www.youtube.com/watch?v=${v.id}` : `https://www.instagram.com/reel/${v.id}/`;
        const inner = yt
          ? `<button class="video__cover" type="button" data-id="${v.id}" data-url="${url}" aria-label="Reproducir video"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"></button>`
          : `<iframe src="https://www.instagram.com/reel/${v.id}/embed" loading="lazy" title="Reel de Instagram" allowfullscreen></iframe>`;
        const wide = yt && !v.short;
        return `<div data-item${wide ? ' class="is-wide"' : ''}><div class="video__frame${wide ? ' video__frame--wide' : ''}">${inner}</div><a class="video__link" href="${url}" target="_blank" rel="noopener">${yt ? 'Ver en YouTube' : 'Ver en Instagram'}</a></div>`;
      };

      const canal = (c, i) => {
        const inner = `<strong data-path="canales.items.${i}.nombre">${esc(c.nombre)}</strong><span>${esc(d.canales.cardText)}</span><em>${c.link ? 'Escuchar' : 'Link próximamente'}</em>`;
        const at = `class="card" data-item data-href="canales.items.${i}.link"`;
        return c.link ? `<a ${at} href="${esc(safe(c.link))}" target="_blank" rel="noopener">${inner}</a>` : `<div ${at}>${inner}</div>`;
      };

      const hero = `<header class="hero"><div class="container hero__grid"><div class="hero__text">
        <h1 class="hero__name">${T('hero.name1')}${T('hero.name2')}</h1>${T('hero.tag', 'p', 'hero__tag')}${T('hero.lead', 'p', 'hero__lead')}
        <div class="btn-row"><a class="btn btn--primary" href="#soundcloud">${T('hero.btn1')}</a><a class="btn" href="#contacto">${T('hero.btn2')}</a></div>
        </div>${ph('hero.photo', 'hero__photo')}</div></header>`;

      const nav = `<nav class="nav" aria-label="Secciones"><div class="container">${IDS.map((k) => `<a href="#${k}">${esc(d[k].kicker)}</a>`).join('')}</div></nav>`;

      const bio = sec('bio', `
        <div class="bio">
          ${list('bio.paragraphs', 'bio__text', 'div', (p, i) => `<div data-item><p data-path="bio.paragraphs.${i}">${esc(p)}</p></div>`, 'Nuevo párrafo')}
          ${ph('bio.photo', 'bio__photo')}
        </div>
        ${list('bio.facts', 'facts', 'dl', (f, i) => `<div data-item><dt data-path="bio.facts.${i}.k">${esc(f.k)}</dt><dd data-path="bio.facts.${i}.v">${esc(f.v)}</dd></div>`, { k: 'Dato', v: 'Valor' })}
        ${T('bio.productorasTitle', 'h3', 'subhead')}
        ${list('bio.productoras', 'chips', 'ul', (x, i) => `<li data-item><span data-path="bio.productoras.${i}">${esc(x)}</span></li>`, 'Nueva productora')}
        ${T('bio.lineupTitle', 'h3', 'subhead')}
        ${list('bio.lineup', 'lineup', 'ul', (x, i) => `<li data-item><span data-path="bio.lineup.${i}">${esc(x)}</span></li>`, 'Nuevo artista')}`);

      const sc = sec('soundcloud', `<a class="sc-card" href="${esc(safe(d.soundcloud.url))}" data-href="soundcloud.url" target="_blank" rel="noopener">
        <span class="sc-card__play" aria-hidden="true"></span>
        <span class="sc-card__text">${T('soundcloud.cardTitle', 'strong')}${T('soundcloud.cardText')}</span>
        <span class="btn btn--primary">${T('soundcloud.btn')}</span></a>`);

      const videos = sec('videos', `<div class="videos" data-list="videos.items" data-add="video">${d.videos.items.map(vid).join('')}</div>`);
      const canales = sec('canales', list('canales.items', 'cards', 'div', canal, { nombre: 'Nuevo canal', link: '' }));

      const fotos = sec('fotos', `<div class="carousel">
        <div class="carousel__track" id="c-track" tabindex="0" aria-label="Galería de fotos" data-list="fotos.items" data-add="photo">
          ${d.fotos.items.map((o, i) => `<figure class="carousel__slide" data-item data-photo="fotos.items.${i}"><img src="${esc(S.src(o.src))}" alt="${esc(o.alt)}" style="object-position:center ${o.pos}%" loading="lazy"></figure>`).join('')}
        </div>
        <button class="carousel__btn carousel__btn--prev" type="button" aria-label="Foto anterior">&#8249;</button>
        <button class="carousel__btn carousel__btn--next" type="button" aria-label="Foto siguiente">&#8250;</button>
        <div class="carousel__dots"></div></div>`);

      const c = d.contacto;
      const contacto = sec('contacto', `<a class="contact__mail" href="mailto:${esc(c.email)}">${T('contacto.email')}</a>
        <div class="btn-row">
          <a class="btn btn--primary" href="mailto:${esc(c.email)}">${T('contacto.btnMail')}</a>
          <button class="btn copy" type="button">Copiar email</button>
          <a class="btn" href="${esc(safe(c.instagram))}" data-href="contacto.instagram" target="_blank" rel="noopener">${T('contacto.instagramLabel')}</a>
          <a class="btn" href="${esc(safe(d.soundcloud.url))}" data-href="soundcloud.url" target="_blank" rel="noopener">${T('contacto.btnSc')}</a>
        </div>`, 'section--last');

      document.getElementById('app').innerHTML = hero + nav + `<main>${bio}${sc}${videos}${canales}${fotos}${contacto}</main>` +
        `<footer class="footer"><div class="container">${T('footer')}</div></footer>`;
    },

    /** Carrusel, sección activa, y handlers globales (una sola vez) */
    ui() {
      const app = document.getElementById('app'), S = this;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      const tr = app.querySelector('#c-track');
      if (tr) {
        const slides = [...tr.children], dots = app.querySelector('.carousel__dots');
        const cur = () => Math.round(tr.scrollLeft / tr.clientWidth);
        const go = (i) => tr.scrollTo({ left: ((i + slides.length) % slides.length) * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
        slides.forEach((_, i) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'carousel__dot'; b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1));
          b.onclick = () => go(i); dots.append(b);
        });
        const upd = () => [...dots.children].forEach((b, i) => b.classList.toggle('is-active', i === cur()));
        tr.addEventListener('scroll', upd, { passive: true }); upd();
        app.querySelector('.carousel__btn--prev').onclick = () => go(cur() - 1);
        app.querySelector('.carousel__btn--next').onclick = () => go(cur() + 1);
      }

      if (this.io) this.io.disconnect();
      const links = [...app.querySelectorAll('.nav a')];
      this.io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.hash === '#' + e.target.id));
      }), { rootMargin: '-40% 0px -55% 0px' });
      app.querySelectorAll('.section').forEach((s) => this.io.observe(s));

      if (this._once) return;
      this._once = true;

      // Lightbox
      const lb = document.createElement('div');
      lb.className = 'lb'; lb.hidden = true;
      lb.innerHTML = '<button class="lb__x" aria-label="Cerrar">&times;</button><button class="lb__p" aria-label="Anterior">&#8249;</button><img alt=""><button class="lb__n" aria-label="Siguiente">&#8250;</button>';
      document.body.append(lb);
      let n = 0;
      const imgs = () => [...document.querySelectorAll('.carousel__slide img')];
      const show = (i) => { const a = imgs(); n = (i + a.length) % a.length; const im = lb.querySelector('img'); im.src = a[n].src; im.alt = a[n].alt; };
      document.addEventListener('keydown', (e) => {
        if (lb.hidden) return;
        if (e.key === 'Escape') lb.hidden = true;
        if (e.key === 'ArrowLeft') show(n - 1);
        if (e.key === 'ArrowRight') show(n + 1);
      });

      document.addEventListener('click', (e) => {
        const t = e.target;
        const im = t.closest('.carousel__slide img');
        if (im && !S.edit) { show(imgs().indexOf(im)); lb.hidden = false; lb.querySelector('.lb__x').focus(); }
        else if (t === lb || t.closest('.lb__x')) lb.hidden = true;
        else if (t.closest('.lb__p')) show(n - 1);
        else if (t.closest('.lb__n')) show(n + 1);

        const cp = t.closest('.copy');
        if (cp && navigator.clipboard) {
          navigator.clipboard.writeText(S.data.contacto.email).then(() => {
            cp.textContent = 'Copiado'; cp.classList.add('is-done');
            setTimeout(() => { cp.textContent = 'Copiar email'; cp.classList.remove('is-done'); }, 1600);
          });
        }

        const cv = t.closest('.video__cover');
        if (cv) {
          // YouTube no embebe desde file://, ahí se abre en otra pestaña
          if (location.protocol === 'file:') return window.open(cv.dataset.url, '_blank', 'noopener');
          cv.parentElement.innerHTML = `<iframe src="https://www.youtube.com/embed/${cv.dataset.id}?autoplay=1&rel=0&playsinline=1" title="Video de Franco Sánchez" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
        }
      });
    }
  };

  window.Site = Site;
})();
