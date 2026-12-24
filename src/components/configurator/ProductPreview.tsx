import React, { Component, Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { Bug, Camera, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { TentModel } from '../three/TentModel';
import { useConfiguratorStore } from '../../store/configuratorStore';

type CameraPreset = 'front' | 'back' | 'left' | 'right' | 'top' | 'reset';

const CAMERA_PRESETS: Record<CameraPreset, { label: string; pos: [number, number, number] }> = {
  front: { label: 'Front', pos: [0, 1.4, 5.2] },
  back: { label: 'Back', pos: [0, 1.4, -5.2] },
  left: { label: 'Left', pos: [-5.2, 1.4, 0] },
  right: { label: 'Right', pos: [5.2, 1.4, 0] },
  top: { label: 'Top', pos: [0, 6.2, 0.5] },
  reset: { label: 'Reset View', pos: [4.2, 2.4, 4.6] },
};

function CameraRig({
  targetPos,
  onArrived,
}: {
  targetPos: [number, number, number] | null;
  onArrived: () => void;
}) {
  const vec = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!targetPos) return;
    vec.current.set(targetPos[0], targetPos[1], targetPos[2]);
    state.camera.position.lerp(vec.current, Math.min(1, delta * 6));
    state.camera.lookAt(0, 0.2, 0);
    if (state.camera.position.distanceTo(vec.current) < 0.05) {
      state.camera.position.copy(vec.current);
      onArrived();
    }
  });

  return null;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Unable to load 3D Tent Preview
          </p>
          <p className="mt-1 text-xs text-slate-500">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ProductPreview({
  onCaptureScreenshot,
}: {
  onCaptureScreenshot?: (dataUrl: string) => void;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const debugMeshMode = useConfiguratorStore((s) => s.debugMeshMode);
  const setDebugMeshMode = useConfiguratorStore((s) => s.setDebugMeshMode);
  const [cameraTarget, setCameraTarget] = useState<[number, number, number] | null>(null);

  const handleResetCamera = () => {
    setCameraTarget(CAMERA_PRESETS.reset.pos);
    controlsRef.current?.reset();
  };

  const handleScreenshot = () => {
    const canvas = document.querySelector<HTMLCanvasElement>('#tent-3d-canvas canvas');
    if (canvas && onCaptureScreenshot) {
      onCaptureScreenshot(canvas.toDataURL('image/png'));
    }
  };

  return (
    <div
      id="tent-3d-canvas"
      className="relative h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-slate-100 to-slate-200/70"
    >
      {/* Top-left badge */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2">
        <span className="rounded-md bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700 shadow-xs backdrop-blur-xs">
          Interactive 3D Preview • Drag to orbit, scroll to zoom
        </span>
      </div>

      {/* Top-right controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDebugMeshMode(!debugMeshMode)}
          title="Toggle Mesh Inspection Mode"
          className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium shadow-xs transition ${
            debugMeshMode
              ? 'bg-amber-500 text-white'
              : 'bg-white/90 text-slate-700 hover:bg-white'
          }`}
        >
          <Bug className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Mesh Debug</span>
        </button>

        {onCaptureScreenshot && (
          <button
            type="button"
            onClick={handleScreenshot}
            title="Capture 3D Snapshot"
            className="flex items-center gap-1 rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-white"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleResetCamera}
          title="Reset Camera"
          className="flex items-center gap-1 rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {debugMeshMode && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-md bg-slate-900/85 px-3 py-2 text-xs text-white backdrop-blur-xs">
          <p className="font-semibold">GLB Mesh Mapping (Tent_8_8.glb)</p>
          <p className="text-emerald-300">■ fabric (fabric_Mat) → Canopy Panels</p>
          <p className="text-blue-300">■ leg (Metal_mat) → Frame Legs</p>
          <p className="text-amber-300">■ mechanism (Metal_mat) → Truss Mechanism</p>
        </div>
      )}

      <CanvasErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          camera={{ position: [4.2, 2.4, 4.6], fov: 42, near: 0.1, far: 100 }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight
            position={[6, 9, 6]}
            intensity={1.3}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-5, 4, -4]} intensity={0.4} />

          <Suspense
            fallback={
              <mesh>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#cbd5e1" wireframe />
              </mesh>
            }
          >
            <TentModel />
            <Environment preset="city" />
          </Suspense>

          <ContactShadows
            position={[0, -1.11, 0]}
            opacity={0.35}
            scale={10}
            blur={2.2}
            far={4}
          />

          <OrbitControls
            ref={controlsRef}
            enablePan
            enableZoom
            enableRotate
            minDistance={2.2}
            maxDistance={11}
            maxPolarAngle={Math.PI / 2 - 0.04}
          />

          <CameraRig targetPos={cameraTarget} onArrived={() => setCameraTarget(null)} />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Camera Presets Bar */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-slate-200 bg-white/95 p-1 shadow-xs backdrop-blur-xs">
        {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCameraTarget(CAMERA_PRESETS[key].pos)}
            className="rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            {CAMERA_PRESETS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}
