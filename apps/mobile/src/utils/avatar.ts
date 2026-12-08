/**
 * Foto de perfil — escolhida da galeria ou tirada com a câmara, recortada ao centro em quadrado,
 * reduzida para 384 px e guardada como data URI JPEG (~30–50 KB) no estado local do peregrino.
 * Fica apenas neste dispositivo (como o resto do perfil) e é apagada com «Apagar todos os dados».
 */
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const SIZE = 384;
export type AvatarResult = { ok: true; uri: string } | { ok: false; reason: "cancelled" | "denied" | "failed" };

export async function pickAvatar(source: "library" | "camera"): Promise<AvatarResult> {
  try {
    const perm = source === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: "denied" };

    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 1 };
    const res = source === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (res.canceled || !res.assets[0]) return { ok: false, reason: "cancelled" };

    const { uri, width, height } = res.assets[0];
    const side = Math.min(width, height);
    const ctx = ImageManipulator.manipulate(uri);
    // Na web (e em alguns Android) o recorte não é oferecido: recorta-se ao centro aqui.
    if (width && height && width !== height) ctx.crop({ originX: Math.round((width - side) / 2), originY: Math.round((height - side) / 2), width: side, height: side });
    ctx.resize({ width: SIZE, height: SIZE });
    const image = await ctx.renderAsync();
    const out = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64: true });
    if (!out.base64) return { ok: false, reason: "failed" };
    return { ok: true, uri: `data:image/jpeg;base64,${out.base64}` };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
