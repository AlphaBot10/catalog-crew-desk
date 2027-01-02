import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import servoPhoto from "@/assets/tpc-servo.asset.json";
import { useLanguage } from "./language";
import { shouldAnimateProduct } from "./motion-policy";

/** Perspective rotation of the supplied photograph, never an invented 360° model. */
export function ServoShowcase() {
  const { t } = useLanguage();
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const network = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [ready, setReady] = useState(false);
  const active = shouldAnimateProduct({ playing, visible, foreground, reduced });

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(preference.matches);
      setPlaying(!preference.matches);
    };
    sync();
    preference.addEventListener("change", sync);
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { threshold: 0.1 });
    if (stage.current) observer.observe(stage.current);
    const visibility = () => setForeground(document.visibilityState === "visible");
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      preference.removeEventListener("change", sync);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void import("gsap").then(({ gsap }) => {
      if (cancelled || !photo.current) return;
      setReady(true);
      if (reduced) {
        gsap.set(photo.current, { clearProps: "transform" });
        return;
      }
      if (!active) return;
      const animation = gsap.timeline({ repeat: -1, yoyo: true })
        .to(photo.current, { rotationY: -18, rotationX: 4, y: -8, duration: 3.5, ease: "sine.inOut", force3D: true })
        .to(photo.current, { rotationY: 18, rotationX: -3, y: 3, duration: 7, ease: "sine.inOut" });
      cleanup = () => { animation.kill(); };
    }).catch(() => setReady(false));
    return () => { cancelled = true; cleanup?.(); };
  }, [active, reduced]);

  useEffect(() => {
    let cancelled = false;
    let effect: { destroy: () => void } | undefined;
    // Keep phones light and static; the photograph's rotation still works.
    if (!active || !window.matchMedia("(min-width: 1024px)").matches) return;
    const probe = document.createElement("canvas");
    if (!probe.getContext("webgl2") && !probe.getContext("webgl")) return;
    void Promise.all([import("vanta/dist/vanta.net.min.js"), import("three")]).then(([{ default: NET }, THREE]) => {
      if (cancelled || !network.current) return;
      effect = NET({
        el: network.current,
        // Vanta uses the old VertexColors option; modern Three expects true.
        THREE: { ...THREE, VertexColors: true },
        backgroundColor: 0xf8fafc,
        color: 0x0a2342,
        points: 4,
        maxDistance: 16,
        spacing: 24,
        showDots: false,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        scale: 1,
        scaleMobile: 1,
      });
    }).catch(() => {
      // Static engineering surface remains if WebGL is unavailable.
    });
    return () => { cancelled = true; effect?.destroy(); };
  }, [active]);

  return <div className="servo-showcase" ref={stage} data-testid="servo-showcase" data-motion={active && ready ? "playing" : "paused"}>
    <div className="servo-showcase-heading"><span className="corporate-kicker">{t("servoCategory")}</span><span className="text-label-sm text-ink-soft">{t("genuinePhoto")}</span></div>
    <div className="servo-perspective">
      <div ref={network} className="servo-network" aria-hidden="true" data-testid="servo-network" />
      <img ref={photo} src={servoPhoto.url} alt={t("servoPhotoAlt")} width={1000} height={1000} fetchPriority="high" className="servo-photograph" />
    </div>
    <div className="servo-showcase-controls">
      <div><p className="font-display text-title-md font-semibold text-navy">{t("servoShowcaseTitle")}</p><p className="mt-1 text-body-sm leading-5 text-ink-soft">{t("servoPhotoNote")}</p></div>
      <button type="button" className="tpc-secondary shrink-0" disabled={!ready || reduced} onClick={() => setPlaying(value => !value)}>{playing && !reduced ? t("pauseRotation") : t("playRotation")}</button>
    </div>
    <Link to="/find" search={{ category: "servo-stabilizers" }} className="servo-category-link">{t("exploreStabilizers")} <span aria-hidden="true">↗</span></Link>
  </div>;
}