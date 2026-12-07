document.addEventListener('DOMContentLoaded', () => {
  const { DATA, Storage, Navigation, WorldPhysics, Lighting, Atmosphere, RootConsole } = window.GDUniverse;
  Navigation.init(); Lighting.init(); WorldPhysics.init();
  if (Atmosphere) Atmosphere.init(); if (RootConsole) RootConsole.init();

  const workspace = document.getElementById('mapWorkspace');
  const canvas = document.getElementById('mapCanvas');
  const routesSvg = document.getElementById('mapRoutesSvg');
  const tooltip = document.getElementById('mapTooltip');
  const inspector = document.getElementById('zoneInspector');
  const quickNav = document.getElementById('mapQuickNav');
  const search = document.getElementById('mapSearch');
  const progressText = document.getElementById('mapProgressText');
  const minimapSvg = document.getElementById('mapMinimapSvg');
  const minimapRoutes = document.getElementById('mapMinimapRoutes');
  const minimapNodes = document.getElementById('mapMinimapNodes');
  const minimapViewport = document.getElementById('mapMinimapViewport');
  const zoomLabel = document.getElementById('mapZoomLabel');
  const WORLD = { width: 2200, height: 1500 };
  let scale = 0.78, panX = 0, panY = 0, isDragging = false;
  let startX = 0, startY = 0, selectedZoneId = null, activeFilter = 'all';
  const zoneById = Object.fromEntries(DATA.zones.map(zone => [zone.id, zone]));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function applyTransform(smooth = false) {
    canvas.style.transition = smooth ? 'transform .48s cubic-bezier(.2,.75,.25,1)' : 'none';
    canvas.style.transform = `translate3d(${panX}px,${panY}px,0) scale(${scale})`;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(scale * 100)}%`;
    updateMinimapViewport();
  }
  function centerOn(x, y, targetScale = scale) {
    scale = clamp(targetScale, .38, 1.65);
    panX = workspace.clientWidth / 2 - x * scale;
    panY = workspace.clientHeight / 2 - y * scale;
    applyTransform(true);
  }
  function zoomAt(clientX, clientY, factor) {
    const rect = workspace.getBoundingClientRect();
    const px = clientX - rect.left, py = clientY - rect.top;
    const worldX = (px - panX) / scale, worldY = (py - panY) / scale;
    const next = clamp(scale * factor, .38, 1.65);
    panX = px - worldX * next; panY = py - worldY * next; scale = next;
    applyTransform(false);
  }
  function routeMarkup() {
    const drawn = new Set(); let markup = '';
    DATA.zones.forEach(zone => zone.connections.forEach(targetId => {
      const target = zoneById[targetId]; if (!target) return;
      const key = [zone.id, targetId].sort().join('--'); if (drawn.has(key)) return;
      drawn.add(key);
      markup += `<line class="map-route-line ${zone.secret || target.secret ? 'route-secret' : ''}" data-from="${zone.id}" data-to="${targetId}" x1="${zone.x}" y1="${zone.y}" x2="${target.x}" y2="${target.y}"/>`;
    }));
    return markup;
  }
  function isVisible(zone, state, query) {
    const visited = state.visitedZones.includes(zone.id);
    const filterMatch = activeFilter === 'all' || (activeFilter === 'visited' && visited) ||
      (activeFilter === 'unvisited' && !visited) || (activeFilter === 'secret' && zone.secret);
    const haystack = `${zone.name} ${zone.sector} ${zone.physicsLabel}`.toLocaleLowerCase('ru');
    return filterMatch && (!query || haystack.includes(query));
  }
  function renderMap() {
    const state = Storage.getState(), query = (search?.value || '').trim().toLocaleLowerCase('ru');
    routesSvg.innerHTML = routeMarkup();
    canvas.querySelectorAll('.map-zone-node').forEach(node => node.remove());
    if (quickNav) quickNav.innerHTML = '';
    DATA.zones.forEach(zone => {
      const visited = state.visitedZones.includes(zone.id), visible = isVisible(zone, state, query);
      const node = document.createElement('button'); node.type = 'button';
      node.className = `map-zone-node ${visited ? 'is-visited' : 'is-unexplored'} ${zone.secret ? 'is-secret' : ''} ${zone.id === selectedZoneId ? 'is-selected' : ''}`;
      node.style.left = `${zone.x}px`; node.style.top = `${zone.y}px`; node.style.setProperty('--node-color', zone.color);
      node.dataset.zoneId = zone.id; node.hidden = !visible;
      node.setAttribute('aria-label', `${zone.name}, ${visited ? 'изучено' : 'не исследовано'}${zone.secret ? ', секретный сектор' : ''}`);
      node.innerHTML = `<span class="node-orbit" aria-hidden="true"></span><div class="node-sector">${zone.sector}</div><div class="node-title">${zone.name}</div><div class="node-physics">${zone.physicsLabel}</div>`;
      node.addEventListener('mouseenter', e => { tooltip.innerHTML = `<h4>${zone.name}</h4><p>${zone.description}</p><small>${visited ? '✓ ИЗУЧЕНО' : '◌ НЕ ИССЛЕДОВАНО'}${zone.secret ? ' · СЕКРЕТНЫЙ СЕКТОР' : ''}</small>`; tooltip.classList.remove('hidden'); moveTooltip(e); });
      node.addEventListener('mousemove', moveTooltip);
      node.addEventListener('mouseleave', () => tooltip.classList.add('hidden'));
      node.addEventListener('click', e => { e.stopPropagation(); selectZone(zone); });
      canvas.appendChild(node);
      if (quickNav) {
        const q = document.createElement('button'); q.type = 'button'; q.className = `physics-pill ${zone.id === selectedZoneId ? 'is-current' : ''}`;
        q.textContent = zone.name; q.hidden = !visible; q.addEventListener('click', () => selectZone(zone)); quickNav.appendChild(q);
      }
    });
    if (progressText) progressText.textContent = `${state.visitedZones.length} / ${DATA.zones.length} исследовано`;
    routesSvg.querySelectorAll('.map-route-line').forEach(line => line.classList.toggle('is-connected', !!selectedZoneId && (line.dataset.from === selectedZoneId || line.dataset.to === selectedZoneId)));
    renderMinimap();
  }
  function renderMinimap() {
    if (!minimapSvg) return;
    minimapRoutes.innerHTML = routeMarkup();
    minimapNodes.innerHTML = DATA.zones.map(zone => `<circle class="minimap-node ${Storage.getState().visitedZones.includes(zone.id) ? 'visited' : ''} ${zone.secret ? 'secret' : ''} ${zone.id === selectedZoneId ? 'selected' : ''}" cx="${zone.x}" cy="${zone.y}" r="${zone.id === selectedZoneId ? 24 : 17}"/>`).join('');
    updateMinimapViewport();
  }
  function updateMinimapViewport() {
    if (!minimapViewport) return;
    minimapViewport.setAttribute('x', clamp(-panX / scale, 0, WORLD.width));
    minimapViewport.setAttribute('y', clamp(-panY / scale, 0, WORLD.height));
    minimapViewport.setAttribute('width', Math.min(WORLD.width, workspace.clientWidth / scale));
    minimapViewport.setAttribute('height', Math.min(WORLD.height, workspace.clientHeight / scale));
  }
  function moveTooltip(e) {
    tooltip.style.left = `${clamp(e.clientX + 16, 12, window.innerWidth - 280)}px`;
    tooltip.style.top = `${clamp(e.clientY + 16, 12, window.innerHeight - 140)}px`;
  }
  function selectZone(zone, shouldCenter = true) {
    const state = Storage.getState();
    if (!state.visitedZones.includes(zone.id)) {
      state.visitedZones.push(zone.id); Storage.addLog(`Открыта новая зона на карте: ${zone.name}`);
      Storage.recalculateAccess(); Navigation.showToast(`Открыта зона: ${zone.name}!`); WorldPhysics.triggerEventPulse();
    }
    selectedZoneId = zone.id;
    if (shouldCenter) centerOn(zone.x, zone.y, Math.max(scale, .92));
    WorldPhysics.applyProfile(zone.physicsProfile, true);
    document.getElementById('inspectorSector').textContent = `${zone.sector} · ${zone.physicsLabel}`;
    document.getElementById('inspectorTitle').textContent = zone.name;
    document.getElementById('inspectorDesc').textContent = zone.description;
    const list = document.getElementById('inspectorPoiList');
    list.innerHTML = zone.pois.map((poi, i) => `<li class="poi-item" data-poi-index="${i}" tabindex="0" role="button"><div><div class="poi-type">${poi.type}</div><strong>${poi.title}</strong></div><span>→</span></li>`).join('');
    list.querySelectorAll('.poi-item').forEach(item => {
      const open = () => { const poi = zone.pois[Number(item.dataset.poiIndex)]; Navigation.openModal(`${zone.name} · ${poi.type}`, poi.title, `<p>${poi.info}</p>`); };
      item.addEventListener('click', open); item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    inspector.classList.remove('hidden-panel'); renderMap();
  }
  workspace.addEventListener('pointerdown', e => {
    if (e.target.closest('.map-zone-node') || (e.button !== undefined && e.button !== 0)) return;
    isDragging = true; startX = e.clientX - panX; startY = e.clientY - panY;
    workspace.classList.add('is-dragging'); workspace.setPointerCapture?.(e.pointerId);
  });
  workspace.addEventListener('pointermove', e => { if (!isDragging) return; panX = e.clientX - startX; panY = e.clientY - startY; applyTransform(false); });
  const stopDrag = () => { isDragging = false; workspace.classList.remove('is-dragging'); };
  workspace.addEventListener('pointerup', stopDrag); workspace.addEventListener('pointercancel', stopDrag);
  workspace.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.1 : .9); }, { passive: false });
  document.getElementById('btnZoomIn').addEventListener('click', () => zoomAt(window.innerWidth / 2, window.innerHeight / 2, 1.18));
  document.getElementById('btnZoomOut').addEventListener('click', () => zoomAt(window.innerWidth / 2, window.innerHeight / 2, .84));
  document.getElementById('btnResetCam').addEventListener('click', () => { selectedZoneId = null; inspector.classList.add('hidden-panel'); centerOn(WORLD.width / 2, WORLD.height / 2, .78); renderMap(); });
  document.getElementById('btnFocusSelected').addEventListener('click', () => { const z = zoneById[selectedZoneId]; if (z) centerOn(z.x, z.y, Math.max(scale, 1.02)); else centerOn(WORLD.width / 2, WORLD.height / 2, .78); });
  document.getElementById('inspectorClose').addEventListener('click', () => inspector.classList.add('hidden-panel'));
  document.querySelectorAll('.map-filter').forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter; document.querySelectorAll('.map-filter').forEach(b => b.classList.toggle('is-active', b === button)); renderMap();
  }));
  search?.addEventListener('input', renderMap);
  search?.addEventListener('keydown', e => { if (e.key === 'Enter') { const z = DATA.zones.find(item => isVisible(item, Storage.getState(), search.value.trim().toLocaleLowerCase('ru'))); if (z) selectZone(z); } });
  minimapSvg?.addEventListener('click', e => {
    const r = minimapSvg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * WORLD.width, y = (e.clientY - r.top) / r.height * WORLD.height;
    const near = DATA.zones.find(z => Math.hypot(z.x - x, z.y - y) < 95); if (near) selectZone(near); else centerOn(x, y, scale);
  });
  document.addEventListener('keydown', e => {
    const typing = ['INPUT','TEXTAREA'].includes(document.activeElement?.tagName);
    if (e.key === '/' && !typing) { e.preventDefault(); search?.focus(); }
    if (e.key === 'Escape') { tooltip.classList.add('hidden'); inspector.classList.add('hidden-panel'); search?.blur(); }
    if (!typing && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault(); const d = 70;
      if (e.key === 'ArrowUp') panY += d; if (e.key === 'ArrowDown') panY -= d;
      if (e.key === 'ArrowLeft') panX += d; if (e.key === 'ArrowRight') panX -= d; applyTransform(false);
    }
    if (!typing && (e.key === '+' || e.key === '=')) zoomAt(innerWidth / 2, innerHeight / 2, 1.12);
    if (!typing && e.key === '-') zoomAt(innerWidth / 2, innerHeight / 2, .89);
  });
  window.addEventListener('resize', updateMinimapViewport);
  renderMap(); centerOn(WORLD.width / 2, WORLD.height / 2, .78);
});
