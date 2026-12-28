import { useEffect, useRef, useState, type ComponentType, type Ref } from "react";
import { StyleSheet, View } from "react-native";
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from "react-native-webview";

// Os tipos de classe da WebView não resolvem com React 19 — tipagem explícita equivalente.
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<RNWebView> }>;
import { MAP_COLORS, MAP_JS, MAP_STYLE_URL, MAPLIBRE_CSS, MAPLIBRE_JS } from "./map-script";
import type { CaminoMapProps } from "./types";
import { hasOfflineMap, mapLibrary, readOffline } from "@/utils/offline";

/** Com a biblioteca guardada vai tudo dentro da página; sem ela (primeira vez sem rede) tenta a da rede. */
function page(p: CaminoMapProps, lib: { js: string; css: string } | null) {
  const init = { styleUrl: MAP_STYLE_URL, offline: hasOfflineMap(), stages: p.stages, towns: p.towns, currentStage: p.currentStage, completed: p.completed, track: p.track, pois: p.pois, user: p.user, dir: p.directions ?? null, bottomPadding: p.bottomPadding };
  const inline = (code: string, tag: "script" | "style") => `<${tag}>${code.replaceAll(`</${tag}`, `<\\/${tag}`)}</${tag}>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
${lib ? inline(lib.css, "style") : `<link rel="stylesheet" href="${MAPLIBRE_CSS}">`}<style>html,body,#map{margin:0;height:100%;background:${MAP_COLORS.canvas};font-family:-apple-system,system-ui,sans-serif}.maplibregl-ctrl-attrib{font-size:10px}</style></head>
<body><div id="map"></div>${lib ? inline(lib.js, "script") : `<script src="${MAPLIBRE_JS}"></script>`}<script>
function emit(m){ window.ReactNativeWebView.postMessage(JSON.stringify(m)); }
window.onerror = function(msg){ emit({ type: 'error', message: String(msg) }); };
${MAP_JS}
if (!window.maplibregl) emit({ type: 'error', message: 'maplibre-unavailable' });
else window.CaminoMap.init('map', window.maplibregl, ${JSON.stringify(init).replaceAll("<", "\\u003c")}, emit);
</script></body></html>`;
}

/** iOS/Android (incl. Expo Go): MapLibre GL JS dentro de uma WebView. */
export function CaminoMap(props: CaminoMapProps) {
  const ref = useRef<RNWebView>(null);
  const ready = useRef(false);
  const { currentStage, completed, track, pois, user, fitKey, locateKey, follow, directions, directionsFitKey, onUserPan, onPoi, onTown, onReady, onError } = props;

  // O HTML só é gerado uma vez; atualizações seguem por postMessage.
  const latest = useRef(props);
  useEffect(() => { latest.current = props; });
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void mapLibrary().then((lib) => { if (alive) setHtml(page(latest.current, lib)); });
    return () => { alive = false; };
  }, []);

  const send = (msg: unknown) => {
    ref.current?.injectJavaScript(`window.CaminoMap && window.CaminoMap.update(${JSON.stringify(msg)}); true;`);
  };

  useEffect(() => {
    if (ready.current) send({ type: "data", data: { currentStage, completed, track, pois }, fit: false });
  }, [currentStage, completed, track, pois]);
  useEffect(() => { if (ready.current) send({ type: "data", data: {}, fit: true }); }, [fitKey, currentStage]);
  useEffect(() => { if (ready.current) send({ type: "directions", dir: directions ?? null, fit: false }); }, [directions]);
  useEffect(() => { if (ready.current && directionsFitKey) send({ type: "fit", bottomPadding: props.bottomPadding }); }, [directionsFitKey]);
  useEffect(() => { if (ready.current && user) send({ type: "user", user, center: !!follow }); }, [user]);
  useEffect(() => { if (ready.current && user && locateKey) send({ type: "user", user, center: true }); }, [locateKey]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.type === "res") void readOffline(m.url).then((b64) => ref.current?.injectJavaScript(`window.CaminoMap.resource(${Number(m.id)}, ${JSON.stringify(b64)}); true;`));
      if (m.type === "ready") { ready.current = true; onReady?.(); }
      if (m.type === "pan") onUserPan?.();
      if (m.type === "poi") onPoi?.(m.id);
      if (m.type === "town") onTown?.(m.id);
      if (m.type === "error") onError?.(m.message);
    } catch {}
  };

  if (!html) return <View style={[StyleSheet.absoluteFill, { backgroundColor: MAP_COLORS.canvas }]} />;

  return (
    <View style={StyleSheet.absoluteFill}>
      <WebView
        ref={ref}
        originWhitelist={["*"]}
        source={{ html, baseUrl: "https://caminoplus.local/" }}
        onMessage={onMessage}
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled
        cacheMode="LOAD_CACHE_ELSE_NETWORK"
        setSupportMultipleWindows={false}
        style={{ backgroundColor: MAP_COLORS.canvas }}
        onError={() => onError?.("webview")}
        accessibilityLabel="Mapa"
      />
    </View>
  );
}

/** Pedido explícito para centrar no utilizador (usado pelo botão de localização). */
export type { CaminoMapProps };
