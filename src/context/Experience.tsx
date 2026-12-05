import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAnimationControls } from "framer-motion";
import Dossier from "../components/overlays/Dossier";
import Toasts from "../components/overlays/Toasts";
import TransitionLayer from "../components/overlays/TransitionLayer";
import Warp from "../components/overlays/Warp";
import { SECTIONS, type Accent } from "../lib/content";
import { isSoundOn, setSound, uiSound } from "../lib/audio";
import { scrollToId } from "../lib/scroll";
import type { DossierData, ToastItem } from "../lib/types";

interface XP {
  ready: boolean;
  setReady: (v: boolean) => void;
  soundOn: boolean;
  toggleSound: () => void;
  toast: (msg: string, tone?: Accent) => void;
  /** cinematic wipe, then jump to a section */
  goTo: (id: string) => void;
  /** hyperspace effect; resolves when it ends */
  warp: (label?: string) => Promise<void>;
  openDossier: (d: DossierData) => void;
}

const Ctx = createContext<XP | null>(null);

export function useXP() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useXP must be used inside <ExperienceProvider>");
  return c;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dossier, setDossier] = useState<DossierData | null>(null);
  const [transLabel, setTransLabel] = useState("");
  const [covered, setCovered] = useState(false);
  const [warping, setWarping] = useState(false);
  const [warpLabel, setWarpLabel] = useState("");
  const controls = useAnimationControls();
  const busy = useRef(false);
  const toastId = useRef(0);

  const toast = useCallback((msg: string, tone: Accent = "acid") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const goTo = useCallback(
    async (id: string) => {
      if (busy.current) return;
      if (!document.getElementById(id)) return;
      busy.current = true;
      setTransLabel(SECTIONS.find((s) => s.id === id)?.label ?? id);
      uiSound("whoosh");
      await controls.start("cover");
      setCovered(true);
      scrollToId(id, true);
      await wait(380);
      setCovered(false);
      await controls.start("reveal");
      controls.set("idle");
      busy.current = false;
    },
    [controls],
  );

  const warp = useCallback(async (label = "") => {
    setWarpLabel(label);
    setWarping(true);
    uiSound("whoosh");
    await wait(2000);
    setWarping(false);
    await wait(350);
  }, []);

  const toggleSound = useCallback(() => {
    const next = !isSoundOn();
    setSound(next);
    setSoundOn(next);
    toast(next ? "Audio link online" : "Audio link severed", next ? "acid" : "volt");
    if (next) uiSound("open");
  }, [toast]);

  const closeDossier = useCallback(() => setDossier(null), []);
  const openDossier = useCallback((d: DossierData) => {
    uiSound("open");
    setDossier(d);
  }, []);

  const runAction = useCallback(async () => {
    const d = dossier;
    if (!d) return;
    setDossier(null);
    await wait(350);
    if (d.action.kind === "jump") {
      await warp(d.title);
      toast(`Link established // ${d.title}`, d.accent);
    } else {
      uiSound("click");
      toast(`Access granted // ${d.title}`, d.accent);
    }
  }, [dossier, toast, warp]);

  const value = useMemo<XP>(
    () => ({ ready, setReady, soundOn, toggleSound, toast, goTo, warp, openDossier }),
    [ready, soundOn, toggleSound, toast, goTo, warp, openDossier],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <Dossier data={dossier} onClose={closeDossier} onAction={runAction} />
      <Warp active={warping} label={warpLabel} />
      <TransitionLayer controls={controls} label={transLabel} covered={covered} />
      <Toasts items={toasts} />
    </Ctx.Provider>
  );
}
