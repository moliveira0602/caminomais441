import { useEffect, useState } from "react";

/** Hora atual como estado: o render fica puro e o que depende do tempo (GPS recente, chegada) atualiza-se sozinho. */
export function useNow(everyMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}
