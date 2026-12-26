import { useEffect, useMemo, useRef, type ComponentType, type Ref } from "react";
import { StyleSheet, View } from "react-native";
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from "react-native-webview";

// Os tipos de classe da WebView não resolvem com React 19 — tipagem explícita equivalente.
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<RNWebView> }>;
import { MAP_COLORS, MAP_JS, MAP_STYLE_URL, MAPLIBRE_CSS, MAPLIBRE_JS } from "./map-script";
import type { CaminoMapProps } from "./types";

/** iOS/Android (incl. Expo Go): MapLibre GL JS dentro de uma WebView. */
export function CaminoMap(props: CaminoMapProps) {
  const ref = useRef<RNWebView>(null);
  const ready = useRef(false);
  const { stages, towns, currentStage, completed, track, pois, user, bottomPadding, fitKey, locateKey, follow, directions, directionsFitKey, onUserPan, onPoi, onTown, onReady, onError } = props;

  const html = useMemo(() => {
    const init = { styleUrl: MAP_STYLE_URL, stages, towns, currentStage, completed, track, pois, user, dir: directions ?? null, bottomPadding };
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="${MAPLIBRE_CSS}"><style>html,body,#map{margin:0;height:100%;background:${MAP_COLORS.canvas};font-family:-apple-system,system-ui,sans-serif}.maplibregl-ctrl-attrib{font-size:10px}</style></head>
<body><div id="map"></div><script src="${MAPLIBRE_JS}"></script><script>
function emit(m){ window.ReactNativeWebView.postMessage(JSON.stringify(m)); }
window.onerror = function(msg){ emit({ type: 'error', message: String(msg) }); };
${MAP_JS}
if (!window.maplibregl) emit({ type: 'error', message: 'maplibre-unavailable' });
else window.CaminoMap.init('map', window.maplibregl, ${JSON.stringify(init)}, emit);
</script></body></html>`;
    // O HTML só é gerado uma vez; atualizações seguem por postMessage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      if (m.type === "ready") { ready.current = true; onReady?.(); }
      if (m.type === "pan") onUserPan?.();
      if (m.type === "poi") onPoi?.(m.id);
      if (m.type === "town") onTown?.(m.id);
      if (m.type === "error") onError?.(m.message);
    } catch {}
  };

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
