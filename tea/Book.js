// The memory book: photo mode, the pages, and looking at one photo.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Image, KeyboardAvoidingView, PanResponder, Platform, TextInput, View as V, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Storage from "@react-native-async-storage/async-storage";
import * as Picker from "expo-image-picker";
import { SaveFormat, manipulateAsync } from "expo-image-manipulator";
import * as shelf from "./shelf";
import { B, Button, Dialog, Icon, T, fill, gold, ink, mid, paper, red, row, shade, soft } from "./ui";
const { LONGEST, MAX, openBook } = require("./memories");
const WIDE = 1600;
const day = (at) => new Date(at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }), short = (at) => new Date(at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
// Saving a fresh copy also drops the place and camera details a photo carries.
async function shrink({ uri, width = 0, height = 0 }) {
  const long = Math.max(width, height), fit = long > WIDE ? [{ resize: width >= height ? { width: WIDE } : { height: WIDE } }] : [];
  return manipulateAsync(uri, fit, { compress: 0.85, format: SaveFormat.JPEG });
}
export function useMemories(say) {
  const [photos, set] = useState([]);
  const [busy, work] = useState(false);
  const book = useMemo(() => openBook(Storage, shelf), []);
  const show = async (list) => set(await Promise.all(list.map(async (p) => ({ ...p, uri: await shelf.url(p.id).catch(() => null) }))));
  useEffect(() => { book.load().then(show).catch(() => {}); }, []);
  const sorry = (e) => say(e?.message === "full"
    ? { title: "The book is full", text: "It holds " + MAX + " photos. Delete one to make room." }
    : { title: "That didn't work", text: "The photo could not be saved. Your device may be out of space, or the file may not be a photo." });
  async function keep(pictures) {
    work(true);
    let n = 0;
    try {
      for (const p of pictures) {
        await show(await book.add(await shrink(p)));
        n++;
      }
    } catch (e) {
      sorry(e);
    }
    work(false);
    return n;
  }
  return {
    photos, busy, keep, full: photos.length >= MAX,
    async pick() {
      if (photos.length >= MAX) return sorry(Error("full")), 0;
      try {
        const got = await Picker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: true, selectionLimit: Math.min(10, MAX - photos.length) });
        return got.canceled ? 0 : await keep(got.assets);
      } catch (e) {
        sorry(e);
        return 0;
      }
    },
    caption: (id, text) => book.caption(id, text).then(show).catch(sorry),
    remove: (id) => book.remove(id).then(show).catch(sorry),
    save: (id) => shelf.save(id).catch(() => say({ title: "That didn't work", text: "The photo could not be saved to your device." })),
  };
}
const round = { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: ink, backgroundColor: paper, boxShadow: "0 3px 0 #7a2622" };
// Menus out of the way, corners to frame with, and a shutter.
export function PhotoMode({ memories, shut, act, note }) {
  const safe = useSafeAreaInsets(), { photos, busy } = memories, latest = photos[photos.length - 1];
  const edge = { position: "absolute", width: 34, height: 34, borderColor: "#fff6de" };
  return (
    <V style={fill} pointerEvents="box-none">
      <V style={[fill, { margin: 12, marginTop: safe.top + 12, marginBottom: safe.bottom + 12 }]} pointerEvents="none">
        <V style={[edge, { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 }]} />
        <V style={[edge, { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 }]} />
        <V style={[edge, { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 }]} />
        <V style={[edge, { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 }]} />
      </V>
      <V style={{ position: "absolute", top: safe.top + 24, left: 24, right: 24, ...row, justifyContent: "space-between", alignItems: "flex-start" }} pointerEvents="box-none">
        <B label="Leave photo mode" press={act.leave} style={round}><Icon name="close" /></B>
        <V style={{ flex: 1, ...mid }} pointerEvents="none">
          {note && <V role="status" aria-live="polite" style={{ backgroundColor: paper, borderRadius: 7, borderWidth: 2, borderColor: ink, paddingHorizontal: 12, paddingVertical: 6 }}><T bold c={red} n={14}>{note.title}</T></V>}
        </V>
        <V style={{ gap: 10 }}>
          <B label="Turn the tower" press={act.turn} style={round}><Icon name="turn" /></B>
          <B label={shut ? "Open the front" : "Close the front"} press={act.shut} style={round}><Icon name={shut ? "open" : "shut"} /></B>
          <B label="Zoom in" press={() => act.zoom(1)} style={round}><T n={26} bold>+</T></B>
          <B label="Zoom out" press={() => act.zoom(-1)} style={round}><T n={26} bold>−</T></B>
        </V>
      </V>
      <V style={{ position: "absolute", bottom: safe.bottom + 26, left: 26, right: 26, ...row, justifyContent: "space-between" }} pointerEvents="box-none">
        <B label={"Open the memory book, " + photos.length + " photos"} press={act.book} style={{ width: 58, height: 58, borderRadius: 6, borderWidth: 3, borderColor: "#fffaf0", backgroundColor: shade, overflow: "hidden" }}>
          {latest?.uri ? <Image source={{ uri: latest.uri }} accessible={false} style={{ width: "100%", height: "100%" }} /> : <Icon name="book" />}
        </B>
        <B label="Take the photo" disabled={busy} press={act.snap} style={{ width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: "#fffaf0", backgroundColor: busy ? "#b98a78" : red, boxShadow: "0 0 0 3px #4a2420, inset 0 0 0 3px " + gold }} />
        <B label="Add a photo from your device" disabled={busy} press={act.add} style={{ ...round, width: 58, height: 58, borderRadius: 29 }}><Icon name="photo" /></B>
      </V>
    </V>
  );
}
// One photo, taped to the page a little crooked.
function Taped({ p, n, w, h, press }) {
  // Tall pictures are trimmed here and shown whole when opened.
  const shape = Math.max(0.78, Math.min(1.7, p.w / p.h)), foot = 40, ih = Math.min(h - foot - 26, (w - 30) / shape), iw = ih * shape, lean = [-1.8, 1.4, 2, -1.2][n % 4] + "deg";
  return (
    <V style={{ width: w, height: h, ...mid }}>
      <B label={"Open photo, " + (p.caption || day(p.at))} press={press} style={{ transform: [{ rotate: lean }], backgroundColor: "#fffdf6", padding: 7, paddingBottom: 3, boxShadow: "0 3px 9px #3b1d1655" }}>
        <V style={{ position: "absolute", top: -9, left: iw / 2 - 26, width: 66, height: 19, backgroundColor: ["#e8b9a0cc", "#a9c9b6cc", "#e9cf8fcc", "#b7bfdccc"][(p.at + n) % 4], transform: [{ rotate: n % 2 ? "3deg" : "-4deg" }], zIndex: 1 }} />
        {p.uri ? <Image source={{ uri: p.uri }} accessible={false} style={{ width: iw, height: ih, backgroundColor: shade }} /> : <V style={{ width: iw, height: ih, backgroundColor: shade, ...mid }}><T n={13} c={soft}>Photo missing</T></V>}
        <V style={{ width: iw, height: foot - 2, ...mid }}>
          {!!p.caption && <T n={14} bold lines={1}>{p.caption}</T>}
          <T n={12} c={soft} lines={1}>{short(p.at)}</T>
        </V>
      </B>
    </V>
  );
}
export function Book({ memories, still, close, camera, play }) {
  const { width, height } = useWindowDimensions(), safe = useSafeAreaInsets();
  const { photos, busy } = memories, wide = width >= 760, each = height < 480 ? 1 : 2, per = each * (wide ? 2 : 1), pages = Math.max(1, Math.ceil(photos.length / per));
  const [at, go] = useState(pages - 1);
  const [open, view] = useState(null);
  const now = Math.min(at, pages - 1), move = useRef(new Animated.Value(0)).current, loaded = useRef(photos.length);
  const swing = (way) => {
    if (still) return;
    move.setValue(way);
    Animated.timing(move, { toValue: 0, duration: 260, useNativeDriver: Platform.OS !== "web" }).start();
  };
  const flip = (way) => {
    const next = now + way;
    if (next < 0 || next >= pages) return;
    play("tap");
    go(next);
    swing(way);
  };
  // New photos go on the last page, so turn to it.
  useEffect(() => {
    if (photos.length > loaded.current) go(pages - 1);
    loaded.current = photos.length;
  }, [photos.length]);
  const latest = useRef(flip);
  latest.current = flip;
  const swipe = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, s) => Math.abs(s.dx) > 14 && Math.abs(s.dx) > Math.abs(s.dy) * 1.5,
    onPanResponderRelease: (_, s) => Math.abs(s.dx) > 40 && latest.current(s.dx < 0 ? 1 : -1),
  })).current;
  const pw = Math.min(width - 24, wide ? 980 : 520), ph = height - safe.top - safe.bottom - 176, side = wide ? pw / 2 : pw;
  const shown = photos.find((p) => p.id === open);
  const page = (k) => {
    const first = now * per + k * each, list = photos.slice(first, first + each);
    return (
      <V key={k} style={{ width: side, height: ph, backgroundColor: "#fbeccb", borderWidth: 2, borderColor: ink, borderRadius: 5, ...(wide && (k ? { borderLeftWidth: 1 } : { borderRightWidth: 1 })), boxShadow: k || !wide ? "inset 16px 0 20px -14px #7a4a2a88" : "inset -16px 0 20px -14px #7a4a2a88", justifyContent: "flex-start", overflow: "hidden" }}>
        {list.map((p, j) => <Taped key={p.id} p={p} n={first + j} w={side - 4} h={(ph - 4) / each} press={() => view(p.id)} />)}
        {!photos.length && !k && (
          <V style={{ flex: 1, ...mid, padding: 26, gap: 12 }}>
            <Icon name="book" size={54} c={soft} />
            <T n={20} bold style={{ textAlign: "center" }}>No memories yet</T>
            <T c={soft} style={{ textAlign: "center" }}>Take a photo of the tower, or add one of your own.</T>
          </V>
        )}
      </V>
    );
  };
  const arrow = (way, name) => (
    <B label={name} disabled={now + way < 0 || now + way >= pages} press={() => flip(way)} style={{ width: 50, height: 46, opacity: now + way < 0 || now + way >= pages ? 0.35 : 1 }}><Icon name={way < 0 ? "back" : "next"} size={30} c={paper} /></B>
  );
  return (
    <V role="dialog" aria-modal aria-label="Memory book" accessibilityViewIsModal style={[fill, { zIndex: 8, backgroundColor: "#4b2a26", paddingTop: safe.top + 8, paddingBottom: safe.bottom + 10, alignItems: "center", gap: 8 }]}>
      <V style={{ ...row, width: pw, height: 48 }} aria-hidden={!!shown}>
        <T n={24} bold c={paper} accessibilityRole="header" style={{ flex: 1 }}>Memory book</T>
        <T n={14} c="#e9cfa4">{photos.length} of {MAX}</T>
        <B label="Close the memory book" press={close} style={{ width: 48, height: 48 }}><Icon name="close" c={paper} /></B>
      </V>
      <Animated.View {...swipe.panHandlers} aria-hidden={!!shown} style={{ flexDirection: "row", opacity: move.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.2, 1, 0.2] }), transform: [{ perspective: 1100 }, { rotateY: move.interpolate({ inputRange: [-1, 0, 1], outputRange: ["-55deg", "0deg", "55deg"] }) }] }}>
        {(wide ? [0, 1] : [0]).map(page)}
      </Animated.View>
      <V style={{ ...row, height: 46 }} aria-hidden={!!shown}>
        {arrow(-1, "Previous page")}
        <T c={paper} style={{ minWidth: 92, textAlign: "center" }} aria-live="polite">Page {now + 1} of {pages}</T>
        {arrow(1, "Next page")}
      </V>
      <V style={{ ...row, width: Math.min(pw, 460) }} aria-hidden={!!shown}>
        <Button title="Take a photo" press={camera} style={{ flex: 1 }} />
        <Button quiet title={busy ? "Adding…" : "Add a photo"} on={!busy} press={() => memories.pick()} style={{ flex: 1 }} />
      </V>
      {shown && <Look key={shown.id} p={shown} memories={memories} done={() => view(null)} />}
    </V>
  );
}
function Look({ p, memories, done }) {
  const { width, height } = useWindowDimensions();
  const [text, write] = useState(p.caption);
  const [sure, ask] = useState(false);
  const low = height < 480, w = Math.min(width - 80, 320), h = Math.min(height * 0.42, Math.max(60, height - (low ? 300 : 370)), (w * p.h) / p.w);
  const back = <Button title={low ? "Back" : "Back to the book"} label="Back to the book" press={() => { keep(); done(); }} style={low && { flex: 1 }} />;
  const keep = () => text.trim() !== p.caption && memories.caption(p.id, text);
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={[fill, { zIndex: 9 }]}>
      <Dialog title={sure ? "Delete this photo?" : day(p.at)}>
        <V style={mid}>{p.uri ? <Image source={{ uri: p.uri }} accessibilityLabel={p.caption || "Photo from " + day(p.at)} resizeMode="contain" style={{ width: w, height: h }} /> : <T c={soft}>This photo is missing from your device.</T>}</V>
        {sure ? (
          <>
            <T style={{ textAlign: "center" }}>It will be gone from the memory book for good.</T>
            <Button title="Delete it" press={() => { memories.remove(p.id); done(); }} />
            <Button quiet title="Keep it" press={() => ask(false)} />
          </>
        ) : (
          <>
            <TextInput aria-label="Caption" value={text} onChangeText={write} onBlur={keep} onSubmitEditing={keep} maxLength={LONGEST} placeholder="Write a caption" placeholderTextColor="#8a6a5a" returnKeyType="done"
              style={{ fontFamily: "Regular", fontSize: 16, color: ink, minHeight: 46, paddingHorizontal: 12, borderWidth: 2, borderColor: ink, borderRadius: 6, backgroundColor: "#fffaf0" }} />
            <V style={row}>
              <Button quiet title="Save" label="Save to your device" on={!!p.uri} press={() => memories.save(p.id)} style={{ flex: 1 }} />
              <Button quiet title="Delete" press={() => ask(true)} style={{ flex: 1 }} />
              {low && back}
            </V>
            {!low && back}
          </>
        )}
      </Dialog>
    </KeyboardAvoidingView>
  );
}
