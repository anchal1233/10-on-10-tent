import * as THREE from 'three';
import { SectionDesignState, SectionId } from '../../types/configurator';

/**
 * Composites individual canopy section designs into a single 2048x2048
 * glTF-compatible CanvasTexture for the GLB's `fabric_Mat` material.
 * Also supports creating individual panel textures for procedural Side/Half walls.
 */

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export async function buildCompositeCanopyTexture(
  sections: Record<SectionId, SectionDesignState>
): Promise<THREE.CanvasTexture> {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base fill from roof color
    ctx.fillStyle = sections.roof.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, size, size);

    // Draw each canopy section into its quadrant/region
    const regions: { id: SectionId; x: number; y: number; w: number; h: number }[] = [
      { id: 'roof', x: 0, y: 0, w: size, h: size * 0.5 },
      { id: 'frontValance', x: 0, y: size * 0.5, w: size * 0.5, h: size * 0.25 },
      { id: 'backPanel', x: size * 0.5, y: size * 0.5, w: size * 0.5, h: size * 0.25 },
      { id: 'leftPanel', x: 0, y: size * 0.75, w: size * 0.5, h: size * 0.25 },
      { id: 'rightPanel', x: size * 0.5, y: size * 0.75, w: size * 0.5, h: size * 0.25 },
    ];

    for (const region of regions) {
      const sec = sections[region.id];
      ctx.fillStyle = sec.backgroundColor || '#ffffff';
      ctx.fillRect(region.x, region.y, region.w, region.h);

      if (sec.previewDataUrl) {
        try {
          const img = await loadImage(sec.previewDataUrl);
          ctx.drawImage(img, region.x, region.y, region.w, region.h);
        } catch {
          // Ignore transient image load errors
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

export async function buildPanelTexture(
  section: SectionDesignState
): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = section.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (section.previewDataUrl) {
      try {
        const img = await loadImage(section.previewDataUrl);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      } catch {
        // Ignore transient image load errors
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
