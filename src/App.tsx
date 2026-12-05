import { useEffect, useState } from "react";
import Cursor from "./components/Cursor";
import Loader from "./components/Loader";
import Nav from "./components/Nav";
import ScrollHud from "./components/ScrollHud";
import About from "./components/sections/About";
import Bands from "./components/sections/Bands";
import Dimensions from "./components/sections/Dimensions";
import Experiments from "./components/sections/Experiments";
import Explore from "./components/sections/Explore";
import Footer from "./components/sections/Footer";
import Hero from "./components/sections/Hero";
import { ExperienceProvider, useXP } from "./context/Experience";
import { createLenis, destroyLenis, lockScroll, unlockScroll } from "./lib/scroll";
import { trackGlobals } from "./lib/store";
import Scene from "./three/Scene";

function Experience() {
  const { ready, setReady } = useXP();
  const [loading, setLoading] = useState(true);

  // Smooth scrolling + shared pointer/scroll tracking
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    createLenis();
    const stopTracking = trackGlobals();
    return () => {
      stopTracking();
      destroyLenis();
    };
  }, []);

  // Freeze scroll while the loader is up
  useEffect(() => {
    if (ready) unlockScroll();
    else lockScroll();
  }, [ready]);

  return (
    <div className="relative overflow-x-clip bg-void">
      <Scene />
      <main className="relative z-10">
        <Hero />
        <Bands />
        <Explore />
        <Dimensions />
        <Experiments />
        <About />
        <Footer />
      </main>

      <Nav />
      <ScrollHud />
      <Cursor />
      <div className="grain" aria-hidden />

      {loading && <Loader onReveal={() => setReady(true)} onDone={() => setLoading(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <ExperienceProvider>
      <Experience />
    </ExperienceProvider>
  );
}
