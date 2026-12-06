"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RapierRigidBody,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { BadgeCard } from "./BadgeCard";

export { prepareBadgeAtlas } from "./BadgeCard";

type ContactBadgeSceneProps = {
  active: boolean;
  isFlipped: boolean;
  onReady: () => void;
  onSceneError: () => void;
  onDismiss: () => void;
};

type PointerCaptureTarget = EventTarget & {
  setPointerCapture: (pointerId: number) => void;
  hasPointerCapture: (pointerId: number) => boolean;
  releasePointerCapture: (pointerId: number) => void;
};

function supportsPointerCapture(target: EventTarget | null): target is PointerCaptureTarget {
  return Boolean(
    target &&
    "setPointerCapture" in target &&
    "hasPointerCapture" in target &&
    "releasePointerCapture" in target,
  );
}

function releaseSuspension(body: RapierRigidBody) {
  body.setBodyType(0, true);
  body.wakeUp();
}

function createPersonalBandTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create contact lanyard texture");

  context.fillStyle = "#050505";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#171717";
  context.fillRect(0, 0, canvas.width, 14);
  context.fillRect(0, canvas.height - 14, canvas.width, 14);
  context.strokeStyle = "rgba(255,255,255,.08)";
  context.lineWidth = 2;
  for (let y = 28; y < canvas.height - 28; y += 10) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y + 3);
    context.stroke();
  }

  context.fillStyle = "#f3f0e8";
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.font = "600 48px Manrope, sans-serif";
  for (let x = 48; x < canvas.width; x += 410) {
    context.fillText("ZHUANG SHUKAI", x, canvas.height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function LanyardLine({
  anchor,
  node1,
  node2,
  card,
  onTextureReady,
}: {
  anchor: React.RefObject<RapierRigidBody | null>;
  node1: React.RefObject<RapierRigidBody | null>;
  node2: React.RefObject<RapierRigidBody | null>;
  card: React.RefObject<RapierRigidBody | null>;
  onTextureReady: () => void;
}) {
  const { size } = useThree();
  const [bandTexture, setBandTexture] = useState<THREE.CanvasTexture | null | undefined>(undefined);
  const geometry = useMemo(() => new MeshLineGeometry(), []);
  const bandMaterial = useMemo(() => {
    const material = new MeshLineMaterial({
      color: new THREE.Color(bandTexture ? "#ffffff" : "#050505"),
      lineWidth: 0.48,
      map: bandTexture ?? undefined,
      useMap: bandTexture ? 1 : 0,
      repeat: new THREE.Vector2(-2.8, 1),
      sizeAttenuation: 1,
      resolution: new THREE.Vector2(size.width, size.height),
    });
    material.depthTest = false;
    return material;
  }, [bandTexture, size.height, size.width]);
  const bandLine = useMemo(() => new THREE.Mesh(geometry, bandMaterial), [geometry, bandMaterial]);
  const targets = useMemo(() => Array.from({ length: 4 }, () => new THREE.Vector3()), []);
  const smoothedPoints = useMemo(() => Array.from({ length: 4 }, () => new THREE.Vector3()), []);
  const attachmentOffset = useMemo(() => new THREE.Vector3(), []);
  const cardQuaternion = useMemo(() => new THREE.Quaternion(), []);
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(smoothedPoints, false, "chordal"),
    [smoothedPoints],
  );
  const initialized = useRef(false);
  const reported = useRef(false);

  useEffect(() => {
    let texture: THREE.CanvasTexture | null = null;
    const frame = window.requestAnimationFrame(() => {
      try {
        texture = createPersonalBandTexture();
      } catch {
        // A solid black band can render even if its printed texture is unavailable.
      }
      setBandTexture(texture);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      texture?.dispose();
    };
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => bandMaterial.dispose(), [bandMaterial]);

  useFrame((_, delta) => {
    const anchorBody = anchor.current;
    const cardBody = card.current;
    const upper = node1.current?.translation();
    const lower = node2.current?.translation();
    if (!anchorBody || !cardBody || !upper || !lower) return;
    const anchorTranslation = anchorBody.translation();
    const cardTranslation = cardBody.translation();
    const cardRotation = cardBody.rotation();
    cardQuaternion.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w);
    attachmentOffset.set(0, 1.45, 0).applyQuaternion(cardQuaternion);
    targets[0]
      .set(cardTranslation.x, cardTranslation.y, cardTranslation.z)
      .add(attachmentOffset);
    targets[3].set(anchorTranslation.x, anchorTranslation.y, anchorTranslation.z);
    targets[1].set(lower.x, lower.y, lower.z);
    targets[2].set(upper.x, upper.y, upper.z);

    if (!initialized.current) {
      smoothedPoints.forEach((point, index) => point.copy(targets[index]));
      initialized.current = true;
    } else {
      smoothedPoints[0].copy(targets[0]);
      smoothedPoints[3].copy(targets[3]);
      for (let index = 1; index <= 2; index += 1) {
        const distance = smoothedPoints[index].distanceTo(targets[index]);
        const follow = Math.min(1, 50 * delta * THREE.MathUtils.clamp(distance, 0.1, 1));
        smoothedPoints[index].lerp(targets[index], follow);
      }
    }

    geometry.setPoints(curve.getPoints(size.width < 768 ? 16 : 32));
    if (bandTexture !== undefined && !reported.current) {
      reported.current = true;
      onTextureReady();
    }
  });

  return <primitive object={bandLine} frustumCulled={false} renderOrder={1} />;
}

/*
  The physical chain, GLB hardware and mapped band mirror the supplied
  v0 IRL reference. Only the card atlas content is personalized.
*/

function SuspendedBadge({
  active,
  isFlipped,
  onReady,
  onSceneError,
  anchorXRatio,
  anchorYRatio,
  onDragStart,
  onDragEnd,
  onHoverChange,
}: {
  active: boolean;
  isFlipped: boolean;
  onReady: () => void;
  onSceneError: () => void;
  anchorXRatio: number;
  anchorYRatio: number;
  onDragStart: () => void;
  onDragEnd: () => void;
  onHoverChange: (hovered: boolean) => void;
}) {
  const { viewport, size } = useThree();
  const anchor = useRef<RapierRigidBody>(null!);
  const node1 = useRef<RapierRigidBody>(null!);
  const node2 = useRef<RapierRigidBody>(null!);
  const node3 = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const dragOffset = useRef<THREE.Vector3 | null>(null);
  const pointerWorld = useMemo(() => new THREE.Vector3(), []);
  const pointerDirection = useMemo(() => new THREE.Vector3(), []);
  const cardPosition = useMemo(() => new THREE.Vector3(), []);
  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const readiness = useRef({ card: false, band: false, reported: false });
  const markReady = useCallback((part: "card" | "band") => {
    readiness.current[part] = true;
    if (
      readiness.current.card &&
      readiness.current.band &&
      !readiness.current.reported
    ) {
      readiness.current.reported = true;
      onReady();
    }
  }, [onReady]);
  const markCardReady = useCallback(() => markReady("card"), [markReady]);
  const markBandReady = useCallback(() => markReady("band"), [markReady]);
  const anchorX = (anchorXRatio - 0.5) * viewport.width;
  const anchorY = viewport.height / 2 - anchorYRatio * viewport.height;
  const isMobile = size.width < 768;
  // The reference starts with the band folded to the right of the anchor.
  // Raise the folds slightly if a narrow viewport limits their horizontal spacing.
  const spaceOnRight = viewport.width * (1 - anchorXRatio);
  const entryStepX = THREE.MathUtils.clamp((spaceOnRight - 1.1) / 4, 0, 0.5);
  const entryStepY = Math.sqrt(Math.max(0, 0.22 ** 2 - entryStepX ** 2));
  const entryPosition = (part: number): [number, number, number] => [anchorX + part * entryStepX, anchorY + part * entryStepY, 0];

  const releaseCard = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    dragOffset.current = null;
    if (card.current) releaseSuspension(card.current);
    setDragging(false);
    onDragEnd();
  }, [onDragEnd]);

  useEffect(() => {
    const release = () => {
      if (draggingRef.current) releaseCard();
    };
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", release, true);
    window.addEventListener("mouseup", release, true);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      window.removeEventListener("mouseup", release, true);
      window.removeEventListener("blur", release);
    };
  }, [releaseCard]);

  useFrame((state) => {
    const body = card.current;
    if (!body) return;

    const offset = dragOffset.current;
    if (dragging && offset) {
      pointerWorld.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      pointerDirection.copy(pointerWorld).sub(state.camera.position).normalize();
      pointerWorld.add(pointerDirection.multiplyScalar(state.camera.position.length()));
      targetPosition.copy(pointerWorld).sub(offset);
      [anchor, node1, node2, node3, card].forEach((bodyRef) => bodyRef.current?.wakeUp());
      body.setNextKinematicTranslation(targetPosition);
      return;
    }

    const angularVelocity = body.angvel();
    const rotation = body.rotation();
    body.setAngvel(
      {
        x: angularVelocity.x,
        y: angularVelocity.y - rotation.y * 0.25,
        z: angularVelocity.z,
      },
      true,
    );
  });

  useRopeJoint(anchor, node1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(node1, node2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(node2, node3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(node3, card, [[0, 0, 0], [0, 1.45, 0]]);

  const moveCard = (event: ThreeEvent<PointerEvent>) => {
    if (dragging) event.stopPropagation();
  };

  const startDrag = (event: ThreeEvent<PointerEvent>) => {
    if (!active || !card.current || draggingRef.current) return;
    event.stopPropagation();
    if (supportsPointerCapture(event.target)) event.target.setPointerCapture(event.pointerId);
    const current = card.current.translation();
    cardPosition.set(current.x, current.y, current.z);
    dragOffset.current = event.point.clone().sub(cardPosition);
    card.current.setBodyType(2, true);
    card.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    card.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    draggingRef.current = true;
    setDragging(true);
    onDragStart();
  };

  const stopDrag = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging || !card.current) return;
    event.stopPropagation();
    if (supportsPointerCapture(event.target) && event.target.hasPointerCapture(event.pointerId)) {
      event.target.releasePointerCapture(event.pointerId);
    }
    releaseCard();
  };

  const nodeProps = {
    colliders: false as const,
    linearDamping: 4,
    angularDamping: 4,
    canSleep: true,
  };

  return (
    <>
      <RigidBody ref={anchor} type="fixed" colliders={false} position={[anchorX, anchorY, 0]} />
      <RigidBody ref={node1} {...nodeProps} position={entryPosition(1)}><BallCollider args={[0.1]} /></RigidBody>
      <RigidBody ref={node2} {...nodeProps} position={entryPosition(2)}><BallCollider args={[0.1]} /></RigidBody>
      <RigidBody ref={node3} {...nodeProps} position={entryPosition(3)}><BallCollider args={[0.1]} /></RigidBody>
      <RigidBody
        ref={card}
        colliders={false}
        position={entryPosition(4)}
        linearDamping={4}
        angularDamping={4}
        canSleep
      >
        <CuboidCollider args={[0.8, 1.125, 0.01]} />
        <BadgeCard
          isFlipped={isFlipped}
          isMobile={isMobile}
          onTextureReady={markCardReady}
          onTextureError={onSceneError}
          onPointerDown={startDrag}
          onPointerMove={moveCard}
          onPointerUp={stopDrag}
          onHoverChange={onHoverChange}
        />
      </RigidBody>
      <LanyardLine anchor={anchor} node1={node1} node2={node2} card={card} onTextureReady={markBandReady} />
    </>
  );
}

function BadgeWorld({
  active,
  isFlipped,
  onReady,
  onSceneError,
  onDragStart,
  onDragEnd,
  onHoverChange,
}: {
  active: boolean;
  isFlipped: boolean;
  onReady: () => void;
  onSceneError: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onHoverChange: (hovered: boolean) => void;
}) {
  const { size } = useThree();
  const isMobile = size.width < 768;

  return (
    <>
      <ambientLight intensity={Math.PI} />
      <Physics paused={!active} gravity={[0, -40, 0]} timeStep={isMobile ? 1 / 30 : 1 / 60}>
        <SuspendedBadge
          active={active}
          isFlipped={isFlipped}
          onReady={onReady}
          onSceneError={onSceneError}
          anchorXRatio={isMobile ? 0.5 : 0.68}
          anchorYRatio={-Math.max(18, size.height * 0.025) / Math.max(1, size.height)}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onHoverChange={onHoverChange}
        />
      </Physics>
      <Environment blur={0.75}>
        <Lightformer
          intensity={2}
          color="white"
          position={[0, -1, 5]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[100, 0.1, 1]}
        />
        <Lightformer
          intensity={3}
          color="white"
          position={[-1, -1, 1]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[100, 0.1, 1]}
        />
        <Lightformer
          intensity={3}
          color="white"
          position={[1, 1, 1]}
          rotation={[0, 0, Math.PI / 3]}
          scale={[100, 0.1, 1]}
        />
        <Lightformer
          intensity={10}
          color="white"
          position={[-10, 0, 14]}
          rotation={[0, Math.PI / 2, Math.PI / 3]}
          scale={[100, 10, 1]}
        />
      </Environment>
    </>
  );
}

function WebGLContextGuard({ onSceneError }: { onSceneError: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onSceneError();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    return () => canvas.removeEventListener("webglcontextlost", handleContextLost);
  }, [gl, onSceneError]);
  return null;
}

export default function ContactBadgeScene({
  active,
  isFlipped,
  onReady,
  onSceneError,
  onDismiss,
}: ContactBadgeSceneProps) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const lastDragAt = useRef(0);
  const markDragStart = useCallback(() => {
    lastDragAt.current = performance.now();
    setDragging(true);
  }, []);
  const markDragEnd = useCallback(() => {
    lastDragAt.current = performance.now();
    setDragging(false);
  }, []);

  return (
    <div
      className="contact-badge-canvas"
      data-contact-drag={dragging ? "grabbing" : hovered ? "grab" : "idle"}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 20], fov: 20, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), 0)}
        onPointerMissed={() => {
          if (performance.now() - lastDragAt.current > 450) onDismiss();
        }}
      >
        <WebGLContextGuard onSceneError={onSceneError} />
        <Suspense fallback={null}>
          <BadgeWorld
            active={active}
            isFlipped={isFlipped}
            onReady={onReady}
            onSceneError={onSceneError}
            onDragStart={markDragStart}
            onDragEnd={markDragEnd}
            onHoverChange={setHovered}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
