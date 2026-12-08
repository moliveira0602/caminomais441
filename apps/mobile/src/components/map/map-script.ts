/**
 * Lógica do mapa MapLibre GL JS — partilhada entre WebView (iOS/Android/Expo Go) e Web.
 * É uma string porque o Hermes não preserva o código-fonte de funções (toString).
 * Contrato: window.CaminoMap.init(container, maplibregl, opts, emit) / .update(msg).
 *
 * Tiles: OpenFreeMap (OSM, sem chave, uso comercial permitido). Para offline em escala
 * usar extração PMTiles própria (ver ARCHITECTURE.md) — nunca os servidores tile.openstreetmap.org.
 */
import { shellSvg } from "@camino/data/brand";

export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
export const MAPLIBRE_VERSION = "5.24.1";
export const MAPLIBRE_JS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.js`;
export const MAPLIBRE_CSS = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.css`;

export const POI_COLORS: Record<string, string> = {
  accommodation: "#064AA6", water: "#0891B2", pharmacy: "#15966A", hospital: "#C62A39",
  church: "#6B4F00", restaurant: "#D97706", supermarket: "#7C3AED", heritage: "#082747",
};

export const MAP_JS = String.raw`
(function(){
  var SHELL = __SHELL__;
  var COLORS = __COLORS__;
  var map, ml, emit, opts, userMarker, townMarkers = [], loaded = false, queue = [];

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
    map.getSource('current').setData(fc([line(cur.geometry, { n: cur.number })]));
    map.getSource('track').setData(fc(opts.track && opts.track.length > 1 ? [line(opts.track)] : []));
    map.getSource('pois').setData(fc((opts.pois || []).map(function(p){
      return { type: 'Feature', properties: { id: p.id, c: p.category, name: p.name || '' }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } };
    })));
    townMarkers.forEach(function(m){ m.remove(); });
    townMarkers = opts.towns.map(function(t, i){
      var el = document.createElement('button');
      el.setAttribute('aria-label', t.name);
      el.style.cssText = 'width:34px;height:34px;border-radius:9px;background:#082747;border:2px solid #fff;box-shadow:0 2px 8px rgba(8,39,71,.35);display:grid;place-items:center;padding:0;cursor:pointer';
      el.innerHTML = SHELL;
      el.onclick = function(ev){ ev.stopPropagation(); emit({ type: 'town', id: t.id, index: i }); };
      return new ml.Marker({ element: el }).setLngLat(t.point).addTo(map);
    });
    setUser();
  }

  function setUser(){
    if (!opts.user) { if (userMarker) { userMarker.remove(); userMarker = null; } return; }
    if (!userMarker) {
      var el = document.createElement('div');
      el.style.cssText = 'width:18px;height:18px;border-radius:50%;background:#064AA6;border:3px solid #fff;box-shadow:0 0 0 6px rgba(6,74,166,.22),0 1px 4px rgba(0,0,0,.3)';
      userMarker = new ml.Marker({ element: el }).setLngLat([opts.user.lon, opts.user.lat]).addTo(map);
    } else userMarker.setLngLat([opts.user.lon, opts.user.lat]);
  }

  function fitStage(animate){
    var cur = opts.stages.find(function(s){ return s.number === opts.currentStage; }) || opts.stages[0];
    map.fitBounds(stageBounds(cur), { padding: { top: 70, left: 40, right: 40, bottom: opts.bottomPadding || 260 }, duration: animate ? 700 : 0 });
  }

  function addLayers(){
    map.addSource('route', { type: 'geojson', data: fc([]) });
    map.addSource('current', { type: 'geojson', data: fc([]) });
    map.addSource('track', { type: 'geojson', data: fc([]) });
    map.addSource('pois', { type: 'geojson', data: fc([]), cluster: true, clusterRadius: 38, clusterMaxZoom: 13 });
    // Traçado completo (validado OSM): azul suave; etapas concluídas a amarelo
    map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 6 } });
    map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['get', 'done'], '#FFC400', '#5B8FD6'], 'line-width': 3.5 } });
    // Etapa atual: azul Camino forte
    map.addLayer({ id: 'current-casing', type: 'line', source: 'current', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 9 } });
    map.addLayer({ id: 'current-line', type: 'line', source: 'current', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#064AA6', 'line-width': 5.5 } });
    // Percurso realizado (GPS): amarelo tracejado sobre o traçado
    map.addLayer({ id: 'track-line', type: 'line', source: 'track', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFC400', 'line-width': 4, 'line-dasharray': [1, 1.5] } });
    map.addLayer({ id: 'poi-cluster', type: 'circle', source: 'pois', filter: ['has', 'point_count'], paint: { 'circle-color': '#082747', 'circle-radius': ['step', ['get', 'point_count'], 13, 20, 17, 100, 22], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
    map.addLayer({ id: 'poi-cluster-n', type: 'symbol', source: 'pois', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11, 'text-font': ['Noto Sans Bold'] }, paint: { 'text-color': '#fff' } });
    var colorExpr = ['match', ['get', 'c']];
    Object.keys(COLORS).forEach(function(k){ colorExpr.push(k, COLORS[k]); });
    colorExpr.push('#5B6B82');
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

  window.CaminoMap = {
    init: function(container, maplibregl, o, emitFn){
      ml = maplibregl; opts = o; emit = emitFn;
      try {
        map = new ml.Map({ container: container, style: o.styleUrl, center: o.stages[0].geometry[0], zoom: 9, attributionControl: { compact: true }, pitchWithRotate: false, dragRotate: false });
      } catch (e) { emit({ type: 'error', message: String(e) }); return; }
      map.touchZoomRotate.disableRotation();
      map.on('error', function(e){ if (!loaded) emit({ type: 'error', message: (e && e.error && e.error.message) || 'map error' }); });
      map.on('load', function(){
        loaded = true;
        addLayers(); setData(); fitStage(false);
        emit({ type: 'ready' });
        queue.forEach(function(m){ window.CaminoMap.update(m); }); queue = [];
      });
    },
    update: function(msg){
      if (!loaded) { queue.push(msg); return; }
      if (msg.type === 'data') { Object.assign(opts, msg.data); setData(); if (msg.fit) fitStage(true); }
      if (msg.type === 'user') { opts.user = msg.user; setUser(); if (msg.center) map.easeTo({ center: [msg.user.lon, msg.user.lat], zoom: Math.max(map.getZoom(), 14) }); }
      if (msg.type === 'fit') fitStage(true);
      if (msg.type === 'resize') map.resize();
    }
  };
})();
`.replace("__COLORS__", JSON.stringify(POI_COLORS)).replace("__SHELL__", JSON.stringify(shellSvg(22)));
