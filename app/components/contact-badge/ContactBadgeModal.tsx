"use client";

import { Component, ReactNode, RefObject, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { StaticBadgeFallback } from "./StaticBadgeFallback";
import { useFocusTrap } from "./useFocusTrap";

type ContactBadgeModalProps = {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

const CLOSE_TIMEOUT_MS = 360;
const SCENE_TIMEOUT_MS = 4500;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function loadBadgeScene() {
  return import("./ContactBadgeScene");
}

function prefersStaticBadge() {
  if (window.matchMedia(`${REDUCED_MOTION}, (max-height: 599px), (max-aspect-ratio: 1/3)`).matches) return true;
  if (!window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) return false;
  const { deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  return (deviceMemory !== undefined && deviceMemory <= 4) || navigator.hardwareConcurrency <= 4;
}

function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ContactBadgeModal({ open, ...props }: ContactBadgeModalProps) {
  const { triggerRef } = props;
  useEffect(() => {
    const trigger = triggerRef.current;
    const preload = () => {
      if (!prefersStaticBadge()) void loadBadgeScene().then(({ prepareBadgeAtlas }) => prepareBadgeAtlas()).catch(() => {});
    };
    let idle: number | undefined;
    const preloadWhenIdle = () => { idle = window.requestIdleCallback?.(preload); };
    if (document.readyState === "complete") preloadWhenIdle();
    else window.addEventListener("load", preloadWhenIdle, { once: true });
    trigger?.addEventListener("pointerenter", preload, { once: true });
    trigger?.addEventListener("focus", preload, { once: true });
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.removeEventListener("load", preloadWhenIdle);
      trigger?.removeEventListener("pointerenter", preload);
      trigger?.removeEventListener("focus", preload);
    };
  }, [triggerRef]);

  return open ? <ContactBadgeDialog {...props} /> : null;
}

function ContactBadgeDialog({ onClose, triggerRef }: Omit<ContactBadgeModalProps, "open">) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const [closing, setClosing] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [mode, setMode] = useState<"loading" | "3d" | "static">(() => prefersStaticBadge() ? "static" : "loading");
  const [Scene, setScene] = useState<Awaited<ReturnType<typeof loadBadgeScene>>["default"] | null>(null);
  const showFallback = useCallback(() => {
    if (!closingRef.current) setMode("static");
  }, []);
  const showScene = useCallback(() => {
    if (!closingRef.current) setMode((current) => current === "loading" ? "3d" : current);
  }, []);
  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (window.matchMedia(REDUCED_MOTION).matches) {
      onClose();
      return;
    }
    setClosing(true);
  }, [onClose]);

  useFocusTrap(true, dialogRef, closeRef, triggerRef, requestClose);

  useEffect(() => {
    if (!closing) return;
    const timeout = window.setTimeout(onClose, CLOSE_TIMEOUT_MS);
    return () => window.clearTimeout(timeout);
  }, [closing, onClose]);

  useEffect(() => {
    const preference = window.matchMedia(REDUCED_MOTION);
    const onMotionChange = () => { if (preference.matches) showFallback(); };
    preference.addEventListener("change", onMotionChange);
    return () => preference.removeEventListener("change", onMotionChange);
  }, [showFallback]);

  useEffect(() => {
    if (mode !== "loading" || closing) return;
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      if (!supportsWebGL()) {
        showFallback();
        return;
      }
      void loadBadgeScene().then(
        ({ default: LoadedScene }) => { if (!cancelled) setScene(() => LoadedScene); },
        () => { if (!cancelled) showFallback(); },
      );
    });
    const timeout = window.setTimeout(showFallback, SCENE_TIMEOUT_MS);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [mode, closing, showFallback]);

  const hint = mode === "loading" ? "正在打开工牌" : isFlipped ? "扫码添加微信" : mode === "3d"
    ? "按住工牌拖动，松手后自然摆回"
    : "翻转工牌查看二维码";

  return createPortal(
    <div
      id="contact-badge-modal"
      className="contact-modal-backdrop"
      data-contact-closing={closing}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-dialog-title"
      onTransitionEnd={(event) => {
        if (closing && event.target === event.currentTarget && event.propertyName === "opacity") {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="contact-modal-shell"
        data-contact-mode={mode}
        tabIndex={-1}
      >
        <h2 id="contact-dialog-title" className="sr-only">联系庄澍凯</h2>
        <button ref={closeRef} className="contact-modal-close" type="button" onClick={requestClose} aria-label="关闭联系工牌">
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>

        <div
          className="contact-modal-stage"
          onClick={(event) => {
            if (event.target === event.currentTarget) requestClose();
          }}
        >
          <div className="contact-badge-presentation">
            {mode === "static" ? <StaticBadgeFallback isFlipped={isFlipped} /> : Scene && (
              <div className={`contact-scene-layer ${mode === "3d" ? "is-ready" : ""}`} aria-hidden={mode !== "3d"}>
                <SceneErrorBoundary onError={showFallback}>
                  <Scene
                    active={mode === "3d" && !closing}
                    isFlipped={isFlipped}
                    onReady={showScene}
                    onSceneError={showFallback}
                    onDismiss={requestClose}
                  />
                </SceneErrorBoundary>
              </div>
            )}
          </div>
        </div>

        <div className="contact-modal-controls">
          <button
            className="badge-flip-button"
            type="button"
            aria-pressed={isFlipped}
            aria-disabled={closing}
            onClick={() => {
              if (!closingRef.current) setIsFlipped((current) => !current);
            }}
          >
            <span>{isFlipped ? "返回个人简介" : "查看联系方式"}</span>
            <i aria-hidden="true">↻</i>
          </button>
          <p aria-live="polite">{hint}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
