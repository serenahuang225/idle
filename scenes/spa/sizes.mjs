// How big a station is and how high it stands, by how many looks it has earned.
// A new one is small and low. Every look makes it larger.
import { GRAND } from "../../spa/trails.mjs";
const at = (list, tier) => list[Math.min(list.length - 1, Math.max(0, tier))];
export const sizeAt = (tier) => GRAND * at([0.74, 0.79, 0.85, 0.9, 0.94, 0.97, 1, 1.03], tier);
export const heightAt = (tier) => at([0.22, 0.32, 0.44, 0.62, 0.7, 0.85, 0.95, 1.05], tier);
