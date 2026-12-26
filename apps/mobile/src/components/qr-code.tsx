import { useMemo } from "react";
import Svg, { Path, Rect } from "react-native-svg";
import QRCode from "qrcode";
import { color } from "@/theme";

/** QR vetorial (sem imagem estática): gerado localmente a partir do texto. */
export function QrCode({ value, size = 200, ink = color.surfaceDark }: { value: string; size?: number; ink?: string }) {
  const { d, n } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
    const count = qr.modules.size;
    let path = "";
    for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (qr.modules.get(x, y)) path += `M${x + 2} ${y + 2}h1v1h-1z`;
    return { d: path, n: count + 4 };
  }, [value]);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
      <Rect width={n} height={n} fill={color.white} />
      <Path d={d} fill={ink} />
    </Svg>
  );
}
