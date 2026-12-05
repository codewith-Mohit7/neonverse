import type { Accent, Stat } from "./content";

export interface DossierData {
  kicker: string;
  title: string;
  subtitle?: string;
  body: string;
  accent: Accent;
  stats: Stat[];
  action: { label: string; kind: "jump" | "access" };
}

export interface ToastItem {
  id: number;
  msg: string;
  tone: Accent;
}
