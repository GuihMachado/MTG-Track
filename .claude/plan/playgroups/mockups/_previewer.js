/* Previewer dos mockups de Playgroups.
 *
 * Cada estado é um <template data-state="…" data-od-id="…"> na página. O
 * previewer monta a barra (estado, tema, largura) e desenha o estado escolhido
 * dentro do quadro do aparelho. Tudo também vem pela URL, para a captura:
 *   pagina.html?state=lista&theme=light&w=1440&bare=1
 *
 * Moldura do app: um template com data-shell="<rota ativa>" ganha menu lateral
 * (desktop), barra e área de conteúdo; data-switch escolhe o seletor do menu
 * lateral (closed | open | locked) e data-sheet abre a folha do celular
 * (menu | menu-open | menu-locked). Ícone: <i data-ic="users" class="ic"></i>.
 */
(function () {
  // data-include: copia um template comum (por id) para dentro de um estado.
  for (const t of document.querySelectorAll('template[data-state]')) {
    for (const slot of t.content.querySelectorAll('[data-include]')) {
      slot.replaceWith(document.getElementById(slot.dataset.include).content.cloneNode(true));
    }
  }

  const params = new URLSearchParams(location.search);
  const templates = [...document.querySelectorAll('template[data-state]')];
  const pick = (key, list, fallback) => (list.includes(params.get(key)) ? params.get(key) : fallback);

  const state = pick('state', templates.map(t => t.dataset.state), templates[0].dataset.state);
  const theme = pick('theme', ['dark', 'light'], 'dark');
  const width = pick('w', ['375', '1440'], '375');

  document.documentElement.classList.toggle('light', theme === 'light');
  if (params.get('bare') === '1') document.documentElement.classList.add('pv-bare');

  const PLAYGROUPS = [
    { name: 'Magicria', mark: 'M', role: 'owner' },
    { name: 'Quinta do Commander', mark: 'Q', role: 'admin' },
    { name: 'Liga da Firma', mark: 'L', role: 'member' },
  ];
  const NAV = [
    { label: 'Mesa', items: [['/dashboard', 'house', 'Home'], ['/matchs', 'swords', 'Partidas'], ['/ranking', 'crown', 'Ranking'], ['/estatisticas', 'chartColumn', 'Estatísticas']] },
    { label: 'Acervo', items: [['/colecao', 'libraryBig', 'Coleção'], ['/proxies', 'printer', 'Proxies'], ['/cards', 'search', 'Buscar carta']] },
    { label: 'Casa', items: [['/rules', 'scrollText', 'Regras da Casa']] },
  ];

  const ic = (name, cls = 'ic') => `<i data-ic="${name}" class="${cls}"></i>`;
  const roleBadge = role =>
    role === 'owner' ? `<span class="role role-owner">${ic('crown', 'ic')}Dono</span>`
    : role === 'admin' ? `<span class="role role-admin">${ic('shield', 'ic')}Admin</span>` : '';

  /** O seletor: botão com o ativo e, aberto, a lista. `locked` = partida em andamento. */
  function switcher(mode, activeName = 'Magicria', id = '') {
    const active = PLAYGROUPS.find(p => p.name === activeName) ?? PLAYGROUPS[0];
    const open = mode === 'open' || mode === 'locked';
    const locked = mode === 'locked';
    const button = `
      <button class="pg-switch plate-quiet ${open ? 'open' : ''}" ${id ? `data-od-id="${id}"` : ''} aria-expanded="${open}">
        <span class="pg-mark">${active.mark}</span>
        <span class="txt"><span class="label-caps">Playgroup</span><span class="nm">${active.name}</span></span>
        ${locked ? ic('lock', 'ic ic-sm chev') : ic('chevronsUpDown', 'ic ic-sm chev')}
      </button>`;
    if (!open) return button;
    const options = PLAYGROUPS.map(p => `
        <button class="pg-opt ${p.name === active.name ? 'active' : ''} ${locked && p.name !== active.name ? 'locked' : ''}" ${locked && p.name !== active.name ? 'disabled' : ''}>
          <span class="pg-mini">${p.mark}</span><span class="nm">${p.name}</span>${roleBadge(p.role)}
          ${locked && p.name !== active.name ? ic('lock', 'ic ic-xs subtle') : ic('check', 'ic ic-sm check')}
        </button>`).join('');
    const lockNote = locked ? `
        <div class="note note-warn" style="margin:4px 4px 6px">${ic('lock', 'ic ic-sm')}
          <span>Partida em andamento. Encerre a partida para trocar de playgroup.</span></div>` : '';
    return `${button}
      <div class="pg-panel glass-panel" style="margin-top:8px">
        <span class="label-caps sec">Seus playgroups</span>
        ${lockNote}${options}
        <div class="pg-sep"></div>
        <button class="pg-opt action">${ic('settings', 'ic ic-sm')}<span class="nm">Gerenciar ${active.name}</span></button>
        <button class="pg-opt action" ${locked ? 'disabled style="opacity:.5"' : ''}>${ic('plus', 'ic ic-sm')}<span class="nm">Criar playgroup</span></button>
        <button class="pg-opt action" ${locked ? 'disabled style="opacity:.5"' : ''}>${ic('ticket', 'ic ic-sm')}<span class="nm">Tenho um link de convite</span></button>
      </div>`;
  }

  function sidebar(active, mode, activeName, noPlaygroup) {
    const groups = NAV.map(g => `
      <div class="group"><span class="label-caps group-label">${g.label}</span>
        ${g.items.map(([route, icon, label]) => `<a class="item ${route === active ? 'active' : ''}">${ic(icon)}<span>${label}</span></a>`).join('')}
      </div>`).join('');
    const top = noPlaygroup
      ? `<button class="pg-switch plate-quiet"><span class="pg-mark" style="background:var(--glass);color:var(--foreground-subtle);border-color:var(--hairline-strong)">${ic('users', 'ic ic-sm')}</span>
           <span class="txt"><span class="label-caps">Playgroup</span><span class="nm subtle" style="font-weight:500">Nenhum ainda</span></span>${ic('chevronsUpDown', 'ic ic-sm chev')}</button>`
      : switcher(mode, activeName, mode === 'closed' ? 'nav-lateral' : '');
    return `<aside class="sidebar">
      <a class="brand"><span class="brand-icon"></span><span>MTG Track</span></a>
      <div>${top}</div>
      <nav class="groups">${groups}</nav>
      <a class="account"><span class="avatar" style="width:34px;height:34px">G</span>
        <span style="min-width:0"><span style="display:block;font-size:14px;font-weight:600">Guilherme</span><span class="label-caps">Sua conta</span></span></a>
    </aside>`;
  }

  function menuSheet(kind, active, activeName) {
    const mode = kind === 'menu-open' ? 'open' : kind === 'menu-locked' ? 'locked' : 'closed';
    const items = NAV.flatMap(g => g.items).map(([route, icon, label]) =>
      `<a class="nav-item ${route === active ? 'active' : ''}">${ic(icon)}<span>${label}</span></a>`).join('');
    return `<div class="scrim menu-scrim"></div>
      <div class="sheet-left plate-high">
        <div><h3 class="menu-title">Menu</h3><p class="subtle" style="font-size:13px;margin-top:4px">Selecione para onde quer ir.</p></div>
        <div>${switcher(mode, activeName, mode === 'closed' ? 'nav-folha' : '')}</div>
        <div style="height:1px;background:var(--hairline)"></div>
        ${mode === 'closed' ? `<nav style="display:grid;gap:6px">${items}</nav>` : ''}
      </div>`;
  }

  function shell(tpl) {
    const route = tpl.dataset.shell;
    const mode = tpl.dataset.switch || 'closed';
    const activeName = tpl.dataset.active || 'Magicria';
    const noPlaygroup = tpl.dataset.noPlaygroup === 'true';
    const frag = tpl.content.cloneNode(true);
    const main = frag.querySelector('[data-main]');
    const overlays = [...frag.querySelectorAll('[data-overlay]')].map(n => n.outerHTML).join('');
    const sheet = tpl.dataset.sheet ? menuSheet(tpl.dataset.sheet, route, activeName) : '';
    const chip = noPlaygroup
      ? `<span class="pg-chip subtle">${ic('users', 'ic')}<span class="name" style="font-weight:500">Sem playgroup</span></span>`
      : `<span class="pg-chip" ${tpl.dataset.chipId ? `data-od-id="${tpl.dataset.chipId}"` : ''}><span class="name">${activeName}</span>${ic('chevronDown', 'ic chev')}</span>`;
    return `<div class="app">
      ${sidebar(route, mode, activeName, noPlaygroup)}
      <div class="app-main">
        <header class="bar">
          <button class="icon-btn mobile-only">${ic('menu', 'ic ic-sm')}</button>
          ${chip}
          <form class="top-search">${ic('search', 'ic ic-sm')}<span>Buscar carta</span></form>
          <span class="spacer"></span>
          <button class="icon-btn desk-only">${ic('sun', 'ic ic-sm')}</button>
          <a class="btn btn-primary top-play">${ic('play', 'ic ic-sm')}Nova partida</a>
          <button class="avatar-btn">G</button>
        </header>
        <div class="content"><div class="content-inner">${main ? main.innerHTML : ''}</div></div>
      </div>
      ${overlays}${sheet}
    </div>`;
  }

  const tpl = templates.find(t => t.dataset.state === state);
  const device = document.createElement('div');
  device.className = 'device';
  device.dataset.w = width;
  device.dataset.odState = tpl.dataset.odId;

  if (tpl.dataset.shell !== undefined) {
    device.innerHTML = shell(tpl);
  } else {
    device.appendChild(tpl.content.cloneNode(true));
  }
  // O estado inteiro carrega a âncora; a peça de dentro pode carregar a sua.
  device.firstElementChild?.setAttribute('data-od-id', tpl.dataset.odId);

  for (const el of device.querySelectorAll('[data-ic]')) {
    el.innerHTML = (window.ICONS || {})[el.dataset.ic] || '';
  }

  // Barra do previewer.
  const bar = document.createElement('div');
  bar.className = 'pv-bar';
  const opt = (value, label, current) => `<option value="${value}" ${value === current ? 'selected' : ''}>${label}</option>`;
  bar.innerHTML = `
    <strong>${document.title}</strong>
    <label>estado <select data-k="state">${templates.map(t => opt(t.dataset.state, t.dataset.label || t.dataset.state, state)).join('')}</select></label>
    <label>tema <select data-k="theme">${opt('dark', 'escuro', theme)}${opt('light', 'claro', theme)}</select></label>
    <label>largura <select data-k="w">${opt('375', '375px', width)}${opt('1440', '1440px', width)}</select></label>
    <span>âncora <span class="pv-od">data-od-id="${tpl.dataset.odId}"</span></span>
    <a href="index.html" style="color:#9cf">← índice</a>`;
  bar.addEventListener('change', event => {
    const key = event.target.dataset.k;
    if (!key) return;
    params.set(key, event.target.value);
    location.search = params.toString();
  });

  const stage = document.createElement('div');
  stage.className = 'pv-stage';
  stage.appendChild(device);
  document.body.prepend(bar, stage);
})();
