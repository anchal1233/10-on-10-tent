import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { buildCompositeCanopyTexture, buildPanelTexture } from './TextureManager';

const FRAME_COLORS: Record<string, string> = {
  silver: '#c2c8d1',
  'matte-black': '#1f2937',
  white: '#f1f5f9',
};

export function TentModel() {
  const { scene } = useGLTF('/glb/Tent_8_8.glb');
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  const frameOption = useConfiguratorStore((s) => s.frameOption);
  const frameFinish = useConfiguratorStore((s) => s.frameFinish);
  const sideWallOption = useConfiguratorStore((s) => s.sideWallOption);
  const halfWallOption = useConfiguratorStore((s) => s.halfWallOption);
  const debugMeshMode = useConfiguratorStore((s) => s.debugMeshMode);
  const sections = useConfiguratorStore((s) => s.sections);

  const canopyTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const sideWallTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const halfWallTextureRef = useRef<THREE.CanvasTexture | null>(null);

  // Update frame visibility, finish, and debug mode
  useEffect(() => {
    const showFrame = frameOption !== "10'x10' Canopy Only (No Frame)";
    const isLightUp = frameOption === "10'x10' Canopy with Light Up Frame";
    const frameHex = FRAME_COLORS[frameFinish] || '#c2c8d1';

    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const name = obj.name.toLowerCase();
      const isFrameMesh = name.includes('leg') || name.includes('mechanism') || name.includes('mesh.001') || name.includes('mesh.002');

      if (isFrameMesh) {
        obj.visible = showFrame;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (mat instanceof THREE.MeshStandardMaterial) {
            if (debugMeshMode) {
              mat.color.set(name.includes('leg') || name.includes('mesh.001') ? '#3b82f6' : '#f59e0b');
            } else {
              mat.color.set(frameHex);
              mat.emissive.set(isLightUp ? '#e0f2fe' : '#000000');
              mat.emissiveIntensity = isLightUp ? 0.35 : 0;
              mat.metalness = frameFinish === 'silver' ? 0.75 : 0.35;
              mat.roughness = frameFinish === 'matte-black' ? 0.55 : 0.3;
            }
            mat.needsUpdate = true;
          }
        });
      }
    });
  }, [clonedScene, frameOption, frameFinish, debugMeshMode]);

  // Update composite canopy texture whenever canopy sections change
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      const tex = await buildCompositeCanopyTexture(sections);
      if (cancelled) {
        tex.dispose();
        return;
      }

      if (canopyTextureRef.current) {
        canopyTextureRef.current.dispose();
      }
      canopyTextureRef.current = tex;

      clonedScene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (mat instanceof THREE.MeshStandardMaterial && mat.name === 'fabric_Mat') {
            if (debugMeshMode) {
              mat.map = null;
              mat.color.set('#10b981');
            } else {
              mat.map = tex;
              mat.color.set('#ffffff');
              mat.roughness = 0.85;
              mat.metalness = 0.02;
            }
            mat.needsUpdate = true;
          }
        });
      });
    }, 80);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    clonedScene,
    debugMeshMode,
    sections.roof,
    sections.frontValance,
    sections.backPanel,
    sections.leftPanel,
    sections.rightPanel,
    sections,
  ]);

  // Cleanup textures on unmount
  useEffect(() => {
    return () => {
      canopyTextureRef.current?.dispose();
      sideWallTextureRef.current?.dispose();
      halfWallTextureRef.current?.dispose();
    };
  }, []);

  // Build side wall & half wall textures
  useEffect(() => {
    let cancelled = false;
    if (sideWallOption === 'None') return;
    buildPanelTexture(sections.sideWalls).then((tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      sideWallTextureRef.current?.dispose();
      sideWallTextureRef.current = tex;
    });
    return () => {
      cancelled = true;
    };
  }, [sideWallOption, sections.sideWalls]);

  useEffect(() => {
    let cancelled = false;
    if (halfWallOption === 'None') return;
    buildPanelTexture(sections.halfWalls).then((tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      halfWallTextureRef.current?.dispose();
      halfWallTextureRef.current = tex;
    });
    return () => {
      cancelled = true;
    };
  }, [halfWallOption, sections.halfWalls]);

  const showBackWall = sideWallOption !== 'None';
  const showLeftWall =
    sideWallOption === '(3) 10ft Side Walls: Single Sided Print' ||
    sideWallOption === '(3) 10ft Side Walls: Double Sided Print';
  const showRightWall = showLeftWall;
  const showHalfWalls = halfWallOption !== 'None';

  return (
    <group position={[0, -1.1, 0]}>
      <primitive object={clonedScene} />

      {/* Procedural Side Walls synced with Side Walls 2D Editor */}
      {showBackWall && (
        <mesh position={[0, 1.05, -1.42]} castShadow receiveShadow>
          <planeGeometry args={[2.8, 2.05]} />
          <meshStandardMaterial
            color={sections.sideWalls.backgroundColor}
            map={sideWallTextureRef.current}
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </mesh>
      )}
      {showLeftWall && (
        <mesh position={[-1.42, 1.05, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <planeGeometry args={[2.8, 2.05]} />
          <meshStandardMaterial
            color={sections.sideWalls.backgroundColor}
            map={sideWallTextureRef.current}
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </mesh>
      )}
      {showRightWall && (
        <mesh position={[1.42, 1.05, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
          <planeGeometry args={[2.8, 2.05]} />
          <meshStandardMaterial
            color={sections.sideWalls.backgroundColor}
            map={sideWallTextureRef.current}
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </mesh>
      )}

      {/* Procedural Half Walls synced with Half Walls 2D Editor */}
      {showHalfWalls && (
        <>
          <mesh position={[-1.42, 0.55, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
            <planeGeometry args={[2.8, 1.0]} />
            <meshStandardMaterial
              color={sections.halfWalls.backgroundColor}
              map={halfWallTextureRef.current}
              side={THREE.DoubleSide}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[1.42, 0.55, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
            <planeGeometry args={[2.8, 1.0]} />
            <meshStandardMaterial
              color={sections.halfWalls.backgroundColor}
              map={halfWallTextureRef.current}
              side={THREE.DoubleSide}
              roughness={0.85}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

useGLTF.preload('/glb/Tent_8_8.glb');
