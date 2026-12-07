document.addEventListener('DOMContentLoaded', () => {
  const { DATA, Storage, Navigation, WorldPhysics, Lighting, Atmosphere, RootConsole } = window.GDUniverse;
  Navigation.init();
  Lighting.init();
  WorldPhysics.init();
  if (Atmosphere) Atmosphere.init();
  if (RootConsole) RootConsole.init();

  const workspace = document.getElementById('mapWorkspace');
  const canvas = document.getElementById('mapCanvas');
  const routesSvg = document.getElementById('mapRoutesSvg');
  const tooltip = document.getElementById('mapTooltip');
  const inspector = document.getElementById('zoneInspector');
  const quickNav = document.getElementById('mapQuickNav');

  let scale = 0.78, panX = 0, panY = 0, isDragging = false, startX = 0, startY = 0;

  function centerOn(worldX, worldY, targetScale = scale) {
    scale = Math.min(1.5, Math.max(0.45, targetScale));
    panX = window.innerWidth / 2 - worldX * scale;
    panY = window.innerHeight / 2 - worldY * scale;
    applyTransform(true);
  }
  function applyTransform(smooth = false) {
    canvas.style.transition = smooth ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    canvas.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
  }

  function renderMap() {
    const state = Storage.getState();
    const zoneById = Object.fromEntries(DATA.zones.map((z) => [z.id, z]));
    const drawnPairs = new Set();
    let svgLines = '';
    DATA.zones.forEach((zone) => {
      zone.connections.forEach((targetId) => {
        const pairKey = [zone.id, targetId].sort().join('--');
        if (drawnPairs.has(pairKey)) return;
        drawnPairs.add(pairKey);
        const target = zoneById[targetId];
        if (!target) return;
        svgLines += `<line class="map-route-line ${zone.secret || target.secret ? 'route-secret' : ''}" x1="${zone.x}" y1="${zone.y}" x2="${target.x}" y2="${target.y}" />`;
      });
    });
    routesSvg.innerHTML = svgLines;
    canvas.querySelectorAll('.map-zone-node').forEach((n) => n.remove());
    if (quickNav) quickNav.innerHTML = '';

    DATA.zones.forEach((zone) => {
      const isVisited = state.visitedZones.includes(zone.id);
      const node = document.createElement('button');
      node.type = 'button';
      node.className = `map-zone-node ${isVisited ? 'is-visited' : 'is-unexplored'}`;
      node.style.left = `${zone.x}px`;
      node.style.top = `${zone.y}px`;
      node.style.setProperty('--node-color', zone.color);
      node.dataset.zoneId = zone.id;
      node.innerHTML = `<div class="node-sector">${zone.sector}</div><div class="node-title">${zone.name}</div><div class="node-physics">${zone.physicsLabel}</div>`;

      node.addEventListener('mouseenter', (e) => {
        tooltip.innerHTML = `<h4>${zone.name}</h4><p>${zone.description}</p>`;
        tooltip.classList.remove('hidden');
        moveTooltip(e);
      });
      node.addEventListener('mousemove', moveTooltip);
      node.addEventListener('mouseleave', () => tooltip.classList.add('hidden'));
      node.addEventListener('click', (e) => { e.stopPropagation(); selectZone(zone); });
      canvas.appendChild(node);

      if (quickNav) {
        const qBtn = document.createElement('button');
        qBtn.type = 'button';
        qBtn.className = 'physics-pill';
        qBtn.textContent = zone.name;
        qBtn.addEventListener('click', () => selectZone(zone));
        quickNav.appendChild(qBtn);
      }
    });
  }

  function moveTooltip(e) {
    tooltip.style.left = `${Math.min(window.innerWidth - 280, e.clientX + 16)}px`;
    tooltip.style.top = `${Math.min(window.innerHeight - 120, e.clientY + 16)}px`;
  }

  function selectZone(zone) {
    const state = Storage.getState();
    if (!state.visitedZones.includes(zone.id)) {
      state.visitedZones.push(zone.id);
      Storage.addLog(`Открыта новая зона на карте: ${zone.name}`);
      Storage.recalculateAccess();
      Navigation.showToast(`Открыта зона: ${zone.name}!`);
      WorldPhysics.triggerEventPulse();
      renderMap();
    }
    document.querySelectorAll('.map-zone-node').forEach((n) => n.classList.toggle('is-selected', n.dataset.zoneId === zone.id));
    centerOn(zone.x, zone.y, 1.02);
    WorldPhysics.applyProfile(zone.physicsProfile, true);

    document.getElementById('inspectorSector').textContent = `${zone.sector} · ${zone.physicsLabel}`;
    document.getElementById('inspectorTitle').textContent = zone.name;
    document.getElementById('inspectorDesc').textContent = zone.description;

    const poiList = document.getElementById('inspectorPoiList');
    poiList.innerHTML = zone.pois.map((poi, idx) => `<li class="poi-item" data-poi-index="${idx}"><div><div class="poi-type">${poi.type}</div><strong>${poi.title}</strong></div><span>→</span></li>`).join('');
    poiList.querySelectorAll('.poi-item').forEach((item) => {
      item.addEventListener('click', () => {
        const poi = zone.pois[Number(item.dataset.poiIndex)];
        Navigation.openModal(`${zone.name} · ${poi.type}`, poi.title, `<p>${poi.info}</p>`);
      });
    });
    inspector.classList.remove('hidden-panel');
  }

  workspace.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.map-zone-node, .zone-inspector, .map-controls, .map-quick-nav')) return;
    isDragging = true; startX = e.clientX - panX; startY = e.clientY - panY;
    workspace.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    panX = e.clientX - startX; panY = e.clientY - startY; applyTransform(false);
  });
  window.addEventListener('pointerup', () => { isDragging = false; workspace.classList.remove('is-dragging'); });
  workspace.addEventListener('wheel', (e) => {
    e.preventDefault();
    scale = Math.min(1.5, Math.max(0.45, scale + (e.deltaY < 0 ? 0.1 : -0.1)));
    applyTransform(false);
  }, { passive: false });

  document.getElementById('btnZoomIn').addEventListener('click', () => { scale = Math.min(1.5, scale + 0.16); applyTransform(true); });
  document.getElementById('btnZoomOut').addEventListener('click', () => { scale = Math.max(0.45, scale - 0.16); applyTransform(true); });
  document.getElementById('btnResetCam').addEventListener('click', () => centerOn(1100, 750, 0.78));
  document.getElementById('inspectorClose').addEventListener('click', () => inspector.classList.add('hidden-panel'));

  renderMap();
  centerOn(1100, 750, 0.78);
});
