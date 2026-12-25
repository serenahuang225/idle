// Photo files on phones. The web version is shelf.web.js.
import { Directory, File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
const room = () => {
  const d = new Directory(Paths.document, "memories");
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
};
// The app's folder can move after an update, so only names are ever stored.
const file = (id) => new File(room(), id + ".jpg");
export const put = async (id, uri) => {
  const from = new File(uri);
  await from.copy(file(id));
  // The resizer leaves a copy behind.
  try { from.delete(); } catch {}
};
export const url = async (id) => (file(id).exists ? file(id).uri : null);
export const drop = async (id) => { if (file(id).exists) file(id).delete(); };
export const ids = async () => room().list().filter((f) => f instanceof File && f.name.endsWith(".jpg")).map((f) => f.name.slice(0, -4));
export const save = (id) => shareAsync(file(id).uri, { mimeType: "image/jpeg", UTI: "public.jpeg", dialogTitle: "Save this photo" });
