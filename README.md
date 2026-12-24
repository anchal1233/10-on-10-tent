# 10x10 Custom Logo Canopy Tent — 3D Product Configurator

A production-ready interactive 3D product configurator built with **React, TypeScript, Vite, Tailwind CSS, Three.js (React Three Fiber + Drei), Zustand, Fabric.js, jsPDF, and React Router**.

## 1. Setup Instructions

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## 2. Architecture & Technical Decisions

- **Centralized State (`src/store/configuratorStore.ts`)**: Zustand serves as the single source of truth for hardware selections, 8 independent section designs, pricing, and active editor mode. Only serializable design data (colors, coordinates, scales, rotations, image data URLs, text properties) is stored—never raw Fabric.js or Three.js objects.
- **2D-to-3D Synchronization**: Edits in the Fabric.js 2D canvas (`CanvasEditor.tsx`) export a PNG data URL to the section's `previewDataUrl` in Zustand. `TentModel.tsx` + `TextureManager.ts` composite the canopy panels into a 2048×2048 `THREE.CanvasTexture` (`SRGBColorSpace`, `flipY: false`) and apply it to `fabric_Mat` in real time.
- **3D Resource Management**: Old `CanvasTexture` instances are explicitly disposed when updated or unmounted.

## 3. GLB Mesh Mapping (`public/glb/Tent_8_8.glb`)

Inspected from the supplied GLB:
- `fabric` (`fabric_Mat`, `Inner_fabric`, `TEXCOORD_0`) → Canopy panels (`roof`, `frontValance`, `backPanel`, `leftPanel`, `rightPanel`)
- `leg` (`Metal_mat`) → Frame legs (visibility & finish controlled by `frameOption` and `frameFinish`)
- `mechanism` (`Metal_mat`) → Truss mechanism
- **Side Walls & Half Walls**: Since the base GLB contains the canopy top and frame, procedural 3D fabric wall meshes are rendered around the tent perimeter and textured from the `sideWalls` and `halfWalls` 2D editor sections.
- **Mesh Debug Mode**: Toggle **Mesh Debug** in the 3D viewer to inspect mesh assignments visually.

## 4. Dynamic Pricing API (`src/services/pricingService.ts`)

Pricing is calculated outside React components via `calculatePricing()` (simulating `POST /api/pricing/calculate`). UI components never hard-code prices.

## 5. Shopify Integration (`src/services/shopifyService.ts`)

`addToShopifyCart()` validates the configuration, verifies the total via `pricingService`, maps `frameOption` to a Shopify Variant ID, and attaches customization metadata as cart line-item `properties`.

> **Production Note**: In live Shopify storefronts, frontend code cannot override a variant's price. Real-world deployments map each hardware/wall combination to Shopify Variant IDs and use Shopify Functions (Cart Transform) or Draft Orders to apply custom pricing securely.

## 6. Iframe Embedding (`/embed/canopy`)

The configurator includes a dedicated, header-free embed route at `/embed/canopy`:

```html
<iframe
  src="https://your-domain.com/embed/canopy"
  width="100%"
  height="850"
  frameborder="0"
  allow="fullscreen"
></iframe>
```

## 7. Known Limitations

- Reference pricing and LED light-up frame options are clearly labeled mock values because live variant pricing could not be scraped from the reference store.
- All 5 canopy panels share the single `fabric_Mat` UV space on `Tent_8_8.glb`; `TextureManager.ts` composites them into quadrants of a 2048×2048 texture.
