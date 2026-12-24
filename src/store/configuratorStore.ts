import { create } from 'zustand';
import {
  DesignElement,
  FrameFinish,
  FrameOption,
  HalfWallOption,
  PricingBreakdown,
  SECTION_METADATA,
  SectionDesignState,
  SectionId,
  SideWallOption,
  TentConfiguration,
} from '../types/configurator';

function createInitialSections(): Record<SectionId, SectionDesignState> {
  const sections = {} as Record<SectionId, SectionDesignState>;
  for (const meta of SECTION_METADATA) {
    sections[meta.id] = {
      sectionId: meta.id,
      label: meta.label,
      backgroundColor: '#ffffff',
      elements: [],
      previewDataUrl: undefined,
    };
  }
  return sections;
}

function generateConfigId(): string {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CFG-10X10-${rand}`;
}

interface ConfiguratorState {
  configurationId: string;
  productId: string;
  productName: string;
  dimensions: string;
  createdAt: string;

  frameOption: FrameOption;
  frameFinish: FrameFinish;
  sideWallOption: SideWallOption;
  halfWallOption: HalfWallOption;
  quantity: number;
  rushArtworkCheck: boolean;

  activeSection: SectionId;
  editorMode: '3d' | '2d';
  debugMeshMode: boolean;

  sections: Record<SectionId, SectionDesignState>;

  pricing: PricingBreakdown | null;
  pricingLoading: boolean;
  pricingError: string | null;

  setFrameOption: (option: FrameOption) => void;
  setFrameFinish: (finish: FrameFinish) => void;
  setSideWallOption: (option: SideWallOption) => void;
  setHalfWallOption: (option: HalfWallOption) => void;
  setQuantity: (quantity: number) => void;
  setRushArtworkCheck: (enabled: boolean) => void;
  setActiveSection: (section: SectionId) => void;
  setEditorMode: (mode: '3d' | '2d') => void;
  setDebugMeshMode: (enabled: boolean) => void;

  updateSectionColor: (sectionId: SectionId, color: string) => void;
  applyColorToSections: (sectionIds: SectionId[], color: string) => void;
  updateSectionElements: (sectionId: SectionId, elements: DesignElement[]) => void;
  updateSectionPreview: (sectionId: SectionId, previewDataUrl: string) => void;
  resetSection: (sectionId: SectionId) => void;

  setPricing: (pricing: PricingBreakdown) => void;
  setPricingLoading: (loading: boolean) => void;
  setPricingError: (error: string | null) => void;

  getSerializableConfiguration: () => TentConfiguration;
}

export const useConfiguratorStore = create<ConfiguratorState>((set, get) => ({
  configurationId: generateConfigId(),
  productId: 'mvp-10x10-custom-canopy-tent',
  productName: '10x10 Logo Canopy Tent',
  dimensions: '10ft × 10ft (120" × 120" × 135" H)',
  createdAt: new Date().toISOString(),

  frameOption: "10'x10' Canopy with Frame",
  frameFinish: 'silver',
  sideWallOption: 'None',
  halfWallOption: 'None',
  quantity: 1,
  rushArtworkCheck: false,

  activeSection: 'roof',
  editorMode: '3d',
  debugMeshMode: false,

  sections: createInitialSections(),

  pricing: null,
  pricingLoading: false,
  pricingError: null,

  setFrameOption: (frameOption) => set({ frameOption }),
  setFrameFinish: (frameFinish) => set({ frameFinish }),
  setSideWallOption: (sideWallOption) =>
    set((state) => {
      const isThreeWalls =
        sideWallOption === '(3) 10ft Side Walls: Single Sided Print' ||
        sideWallOption === '(3) 10ft Side Walls: Double Sided Print';
      return {
        sideWallOption,
        halfWallOption: isThreeWalls ? 'None' : state.halfWallOption,
      };
    }),
  setHalfWallOption: (halfWallOption) => set({ halfWallOption }),
  setQuantity: (quantity) => set({ quantity: Math.max(1, quantity) }),
  setRushArtworkCheck: (rushArtworkCheck) => set({ rushArtworkCheck }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setEditorMode: (editorMode) => set({ editorMode }),
  setDebugMeshMode: (debugMeshMode) => set({ debugMeshMode }),

  updateSectionColor: (sectionId, backgroundColor) =>
    set((state) => ({
      sections: {
        ...state.sections,
        [sectionId]: {
          ...state.sections[sectionId],
          backgroundColor,
        },
      },
    })),

  applyColorToSections: (sectionIds, backgroundColor) =>
    set((state) => {
      const updated = { ...state.sections };
      for (const id of sectionIds) {
        updated[id] = { ...updated[id], backgroundColor };
      }
      return { sections: updated };
    }),

  updateSectionElements: (sectionId, elements) =>
    set((state) => ({
      sections: {
        ...state.sections,
        [sectionId]: {
          ...state.sections[sectionId],
          elements,
        },
      },
    })),

  updateSectionPreview: (sectionId, previewDataUrl) =>
    set((state) => ({
      sections: {
        ...state.sections,
        [sectionId]: {
          ...state.sections[sectionId],
          previewDataUrl,
        },
      },
    })),

  resetSection: (sectionId) =>
    set((state) => ({
      sections: {
        ...state.sections,
        [sectionId]: {
          ...state.sections[sectionId],
          backgroundColor: '#ffffff',
          elements: [],
          previewDataUrl: undefined,
        },
      },
    })),

  setPricing: (pricing) => set({ pricing, pricingError: null }),
  setPricingLoading: (pricingLoading) => set({ pricingLoading }),
  setPricingError: (pricingError) => set({ pricingError }),

  getSerializableConfiguration: () => {
    const s = get();
    return {
      configurationId: s.configurationId,
      productId: s.productId,
      productName: s.productName,
      dimensions: s.dimensions,
      frameOption: s.frameOption,
      frameFinish: s.frameFinish,
      sideWallOption: s.sideWallOption,
      halfWallOption: s.halfWallOption,
      quantity: s.quantity,
      rushArtworkCheck: s.rushArtworkCheck,
      sections: s.sections,
      pricing: s.pricing,
      createdAt: s.createdAt,
    };
  },
}));
