// Photos in the browser's own database, which has far more room than the
// storage the game save uses.
let open;
const store = async (mode, act) => {
  open ||= new Promise((done, fail) => {
    const q = indexedDB.open("teahouse-memories", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("photos");
    q.onsuccess = () => done(q.result);
    q.onerror = () => { open = null; fail(q.error); };
  });
  const t = (await open).transaction("photos", mode), q = act(t.objectStore("photos"));
  return new Promise((done, fail) => {
    t.oncomplete = () => done(q.result);
    t.onerror = t.onabort = () => fail(t.error || q.error);
  });
};
const urls = new Map();
export const put = async (id, uri) => {
  const blob = await (await fetch(uri)).blob();
  await store("readwrite", (s) => s.put(blob, id));
  if (uri.startsWith("blob:")) URL.revokeObjectURL(uri);
};
export const url = async (id) => {
  if (!urls.has(id)) {
    const blob = await store("readonly", (s) => s.get(id));
    if (!blob) return null;
    urls.set(id, URL.createObjectURL(blob));
  }
  return urls.get(id);
};
export const drop = async (id) => {
  await store("readwrite", (s) => s.delete(id));
  if (urls.has(id)) URL.revokeObjectURL(urls.get(id));
  urls.delete(id);
};
export const ids = () => store("readonly", (s) => s.getAllKeys());
export const save = async (id) => {
  const a = document.createElement("a");
  a.href = await url(id);
  a.download = "teahouse-" + id + ".jpg";
  a.click();
};
