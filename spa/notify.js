import { Platform } from "react-native";
import { isRunningInExpoGo } from "expo";
// Loaded only when it's needed: on Android, loading it inside Expo Go throws.
const load = () => require("expo-notifications");
// Changes run one at a time, so a quick return can't leave reminders behind.
let line = Promise.resolve();
const next = (job) => (line = line.then(job).catch(() => {}));
export const canRemind = !(Platform.OS === "android" && isRunningInExpoGo());
// Asks the phone for permission. Resolves to whether reminders can be shown.
export async function allow() {
  try {
    const Notifications = load();
    // Android needs a channel before it will ask.
    if (Platform.OS === "android")
      await Notifications.setNotificationChannelAsync("spa", {
        name: "Reminders",
        importance: Notifications.AndroidImportance.LOW,
      });
    const { granted } = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: false, allowBadge: false },
    });
    return granted;
  } catch {
    return false;
  }
}
export const clear = () =>
  next(async () => {
    const Notifications = load();
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync();
  });
export const plan = (list) =>
  next(async () => {
    const Notifications = load();
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const { at, title, body } of list)
      await Notifications.scheduleNotificationAsync({
        content: { title, body, sound: false },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: "spa" },
      });
  });
