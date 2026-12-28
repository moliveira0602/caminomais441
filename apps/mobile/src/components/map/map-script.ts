/**
 * Lógica do mapa MapLibre GL JS — partilhada entre WebView (iOS/Android/Expo Go) e Web.
 * É uma string porque o Hermes não preserva o código-fonte de funções (toString).
 * Contrato: window.CaminoMap.init(container, maplibregl, opts, emit) / .update(msg).
 *
 * Tiles: OpenFreeMap (OSM, sem chave, uso comercial permitido). Para offline em escala
 * usar extração PMTiles própria (ver ARCHITECTURE.md) — nunca os servidores tile.openstreetmap.org.
 */
import { shellSvg } from "@camino/data/brand";
import { alpha, categoryColor, color } from "@/theme";

export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
export const MAPLIBRE_VERSION = "5.24.1";
export const MAPLIBRE_JS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.js`;
export const MAPLIBRE_CSS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.css`;

/** Cores dos pontos de interesse: vêm do tema, iguais no mapa, nos serviços e nas listas. */
export const POI_COLORS: Record<string, string> = categoryColor;

/** Cores do mapa. A rota em verde-floresta com contorno branco lê-se sobre campo, mata e cidade. */
export const MAP_COLORS = {
  route: "#7F8C74", current: color.secondaryStrong, done: color.primary, directions: color.surfaceDark,
  town: color.surfaceDark, user: color.surfaceDark, userHalo: alpha(color.primary, 0.55), accuracy: color.secondary,
  cluster: color.surfaceDark, shadow: alpha(color.surfaceDark, 0.4), destination: color.danger, other: color.textSecondary,
  canvas: "#ECE9DF",
} as const;

export const MAP_JS = String.raw`
(function(){
  var SHELL = __SHELL__;
  var COLORS = __COLORS__;
  var C = __MAPCOLORS__;
  var map, ml, emit, opts, userMarker, destMarker, townMarkers = [], loaded = false, queue = [];

  function fc(features){ return { type: 'FeatureCollection', features: features }; }
  function line(coords, props){ return { type: 'Feature', properties: props || {}, geometry: { type: 'LineString', coordinates: coords } }; }

  function stageBounds(stage){
    var b = new ml.LngLatBounds(stage.geometry[0], stage.geometry[0]);
    stage.geometry.forEach(function(c){ b.extend(c); });
    return b;
  }

  function setData(){
    var cur = opts.stages.find(function(s){ return s.number === opts.currentStage; }) || opts.stages[0];
    map.getSource('route').setData(fc(opts.stages.map(function(s){ return line(s.geometry, { n: s.number, done: opts.completed.indexOf(s.number) >= 0 }); })));
    map.getSource('current').setData(fc(cur ? [line(cur.geometry, { n: cur.number })] : []));
    map.getSource('track').setData(fc(opts.track && opts.track.length > 1 ? [line(opts.track)] : []));
    map.getSource('pois').setData(fc((opts.pois || []).map(function(p){
      return { type: 'Feature', properties: { id: p.id, c: p.category, name: p.name || '' }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } };
    })));
    townMarkers.forEach(function(m){ m.remove(); });
    townMarkers = opts.towns.map(function(t, i){
      var el = document.createElement('button');
      el.setAttribute('aria-label', t.name);
      el.style.cssText = 'width:34px;height:34px;border-radius:9px;background:' + C.town + ';border:2px solid #fff;box-shadow:0 2px 8px ' + C.shadow + ';display:grid;place-items:center;padding:0;cursor:pointer';
      el.innerHTML = SHELL;
      el.onclick = function(ev){ ev.stopPropagation(); emit({ type: 'town', id: t.id, index: i }); };
      return new ml.Marker({ element: el }).setLngLat(t.point).addTo(map);
    });
    setUser();
  }

  function setUser(){
    var accSrc = map.getSource('acc');
    if (!opts.user) { if (userMarker) { userMarker.remove(); userMarker = null; } if (accSrc) accSrc.setData(fc([])); return; }
    if (!userMarker) {
      var el = document.createElement('div');
      el.style.cssText = 'width:18px;height:18px;border-radius:50%;background:' + C.user + ';border:3px solid #fff;box-shadow:0 0 0 6px ' + C.userHalo + ',0 1px 4px ' + C.shadow;
      el.setAttribute('aria-label', 'Posição atual');
      userMarker = new ml.Marker({ element: el }).setLngLat([opts.user.lon, opts.user.lat]).addTo(map);
    } else userMarker.setLngLat([opts.user.lon, opts.user.lat]);
    // Círculo de incerteza do GPS: raio em metros convertido para píxeis conforme o zoom (512 px/tile → 0,0746 m/px no zoom 20).
    if (accSrc) {
      var m = Math.min(Math.max(opts.user.accuracy || 0, 0), 500);
      accSrc.setData(fc(m >= 8 ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [opts.user.lon, opts.user.lat] } }] : []));
      map.setPaintProperty('acc-circle', 'circle-radius', ['interpolate', ['exponential', 2], ['zoom'], 0, 0, 20, m / (0.0746 * Math.cos(opts.user.lat * Math.PI / 180))]);
    }
  }

  function setDirections(){
    var src = map.getSource('dir');
    var d = opts.dir;
    if (src) src.setData(fc(d && d.line && d.line.length > 1 ? [line(d.line)] : []));
    if (!d || !d.dest) { if (destMarker) { destMarker.remove(); destMarker = null; } return; }
    if (!destMarker) {
      var el = document.createElement('div');
      el.setAttribute('aria-label', 'Destino');
      el.style.cssText = 'width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 8px ' + C.shadow + ';display:grid;place-items:center';
      el.innerHTML = '<div style="width:9px;height:9px;border-radius:50%;background:#fff"></div>';
      destMarker = new ml.Marker({ element: el, anchor: 'bottom', offset: [-9, 6] }).setLngLat([d.dest.lon, d.dest.lat]).addTo(map);
    } else destMarker.setLngLat([d.dest.lon, d.dest.lat]);
    destMarker.getElement().style.background = d.dest.color || C.destination;
  }

  function fitDirections(animate){
    var d = opts.dir;
    if (!d || !d.dest) return fitStage(animate);
    var b = new ml.LngLatBounds([d.dest.lon, d.dest.lat], [d.dest.lon, d.dest.lat]);
    (d.line || []).forEach(function(c){ b.extend(c); });
    if (opts.user) b.extend([opts.user.lon, opts.user.lat]);
    map.fitBounds(b, { padding: { top: 90, left: 50, right: 50, bottom: opts.bottomPadding || 260 }, duration: animate ? 700 : 0, maxZoom: 17 });
  }

  function fitStage(animate){
    var cur = opts.stages.find(function(s){ return s.number === opts.currentStage; }) || opts.stages[0];
    if (!cur) return; // sem etapas (navegação até um ponto): quem enquadra é a rota calculada
    map.fitBounds(stageBounds(cur), { padding: { top: 70, left: 40, right: 40, bottom: opts.bottomPadding || 260 }, duration: animate ? 700 : 0 });
  }

  function addLayers(){
    map.addSource('route', { type: 'geojson', data: fc([]) });
    map.addSource('current', { type: 'geojson', data: fc([]) });
    map.addSource('track', { type: 'geojson', data: fc([]) });
    map.addSource('acc', { type: 'geojson', data: fc([]) });
    map.addSource('dir', { type: 'geojson', data: fc([]) });
    map.addSource('pois', { type: 'geojson', data: fc([]), cluster: true, clusterRadius: 38, clusterMaxZoom: 13 });
    // Traçado completo (validado OSM): verde suave; etapas concluídas a dourado
    map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 6 } });
    map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['get', 'done'], C.done, C.route], 'line-width': 3.5 } });
    // Etapa atual: verde-floresta forte
    map.addLayer({ id: 'current-casing', type: 'line', source: 'current', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 9 } });
    map.addLayer({ id: 'current-line', type: 'line', source: 'current', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.current, 'line-width': 5.5 } });
    map.addLayer({ id: 'acc-circle', type: 'circle', source: 'acc', paint: { 'circle-color': C.accuracy, 'circle-opacity': 0.12, 'circle-stroke-color': C.accuracy, 'circle-stroke-opacity': 0.35, 'circle-stroke-width': 1, 'circle-radius': 0, 'circle-pitch-alignment': 'map' } });
    // Rota a pé até a um serviço (navegação dentro da app)
    map.addLayer({ id: 'dir-casing', type: 'line', source: 'dir', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 10 } });
    map.addLayer({ id: 'dir-line', type: 'line', source: 'dir', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.directions, 'line-width': 6 } });
    // Percurso realizado (GPS): amarelo tracejado sobre o traçado
    map.addLayer({ id: 'track-line', type: 'line', source: 'track', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.done, 'line-width': 4, 'line-dasharray': [1, 1.5] } });
    map.addLayer({ id: 'poi-cluster', type: 'circle', source: 'pois', filter: ['has', 'point_count'], paint: { 'circle-color': C.cluster, 'circle-radius': ['step', ['get', 'point_count'], 13, 20, 17, 100, 22], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
    map.addLayer({ id: 'poi-cluster-n', type: 'symbol', source: 'pois', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11, 'text-font': ['Noto Sans Bold'] }, paint: { 'text-color': '#fff' } });
    var colorExpr = ['match', ['get', 'c']];
    Object.keys(COLORS).forEach(function(k){ colorExpr.push(k, COLORS[k]); });
    colorExpr.push(C.other);
    map.addLayer({ id: 'poi', type: 'circle', source: 'pois', filter: ['!', ['has', 'point_count']], paint: { 'circle-color': colorExpr, 'circle-radius': 7, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
    map.on('click', 'poi', function(e){ var f = e.features && e.features[0]; if (f) emit({ type: 'poi', id: f.properties.id }); });
    map.on('click', 'poi-cluster', function(e){
      var f = e.features[0];
      map.getSource('pois').getClusterExpansionZoom(f.properties.cluster_id).then(function(z){ map.easeTo({ center: f.geometry.coordinates, zoom: z }); });
    });
    ['poi', 'poi-cluster'].forEach(function(id){
      map.on('mouseenter', id, function(){ map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', id, function(){ map.getCanvas().style.cursor = ''; });
    });
  }

  // Apps iOS/Android com mapa guardado: os pedidos passam pela app, que responde com o ficheiro do telemóvel.
  var pending = {}, seq = 0;
  function bridge(){
    ml.addProtocol('cm', function(params){
      var url = 'https://' + params.url.slice('cm://'.length);
      var id = ++seq;
      return new Promise(function(resolve){ pending[id] = resolve; emit({ type: 'res', id: String(id), url: url }); }).then(function(b64){
        if (b64 == null) return fetch(url).then(function(r){ if (!r.ok) throw new Error(r.status + ' ' + url); return params.type === 'json' ? r.json() : r.arrayBuffer(); }).then(function(data){ return { data: data }; });
        var bin = atob(b64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return { data: params.type === 'json' ? JSON.parse(new TextDecoder().decode(bytes)) : bytes.buffer };
      });
    });
  }

  window.CaminoMap = {
    resource: function(id, b64){ var done = pending[id]; delete pending[id]; if (done) done(b64); },
    init: function(container, maplibregl, o, emitFn){
      ml = maplibregl; opts = o; emit = emitFn;
      try {
        if (o.offline) bridge();
        map = new ml.Map({ container: container, style: o.styleUrl, center: o.stages[0] ? o.stages[0].geometry[0] : [-8.6, 41.2], zoom: o.stages[0] ? 9 : 5, attributionControl: { compact: true }, pitchWithRotate: false, dragRotate: false,
          transformRequest: o.offline ? function(u){ return u.indexOf('https://tiles.openfreemap.org/') === 0 ? { url: 'cm://' + u.slice('https://'.length) } : { url: u }; } : undefined });
      } catch (e) { emit({ type: 'error', message: String(e) }); return; }
      map.touchZoomRotate.disableRotation();
      map.on('error', function(e){ if (!loaded) emit({ type: 'error', message: (e && e.error && e.error.message) || 'map error' }); });
      map.on('load', function(){
        loaded = true;
        addLayers(); setData(); setDirections();
        if (opts.dir && opts.dir.dest) fitDirections(false); else fitStage(false);
        map.on('dragstart', function(e){ if (e.originalEvent) emit({ type: 'pan' }); });
        emit({ type: 'ready' });
        queue.forEach(function(m){ window.CaminoMap.update(m); }); queue = [];
      });
    },
    update: function(msg){
      if (!loaded) { queue.push(msg); return; }
      if (msg.bottomPadding) opts.bottomPadding = msg.bottomPadding;
      if (msg.type === 'data') { Object.assign(opts, msg.data); setData(); if (msg.fit) fitStage(true); }
      if (msg.type === 'user') { opts.user = msg.user; setUser(); if (msg.center) map.easeTo({ center: [msg.user.lon, msg.user.lat], zoom: Math.max(map.getZoom(), msg.zoom || 15), duration: 600, padding: { top: 70, left: 20, right: 20, bottom: opts.bottomPadding || 260 } }); }
      if (msg.type === 'directions') { opts.dir = msg.dir; setDirections(); if (msg.fit) fitDirections(true); }
      if (msg.type === 'fit') { if (opts.dir && opts.dir.dest) fitDirections(true); else fitStage(true); }
      if (msg.type === 'resize') map.resize();
    }
  };
})();
`.replace("__COLORS__", JSON.stringify(POI_COLORS)).replace("__MAPCOLORS__", JSON.stringify(MAP_COLORS)).replace("__SHELL__", JSON.stringify(shellSvg(22)));
