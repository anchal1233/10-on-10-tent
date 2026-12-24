export type SectionId =
  | 'frame'
  | 'roof'
  | 'frontValance'
  | 'backPanel'
  | 'leftPanel'
  | 'rightPanel'
  | 'sideWalls'
  | 'halfWalls';

export type FrameOption =
  | "10'x10' Canopy with Frame"
  | "10'x10' Canopy Only (No Frame)"
  | "10'x10' Canopy with Light Up Frame";

export type FrameFinish = 'silver' | 'matte-black' | 'white';

export type SideWallOption =
  | 'None'
  | '(1) 10ft Side Wall: Single Sided Print'
  | '(1) 10ft Side Wall: Double Sided Print'
  | '(3) 10ft Side Walls: Single Sided Print'
  | '(3) 10ft Side Walls: Double Sided Print';

export type HalfWallOption =
  | 'None'
  | 'Half Walls (Set of 2): Single Sided Print'
  | 'Half Walls (Set of 2): Double Sided Print';

export interface DesignElementBase {
  id: string;
  type: 'image' | 'text';
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  angle: number;
}

export interface ImageDesignElement extends DesignElementBase {
  type: 'image';
  src: string;
  name: string;
  width: number;
  height: number;
}

export interface TextDesignElement extends DesignElementBase {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fill: string;
  textAlign: 'left' | 'center' | 'right';
}

export type DesignElement = ImageDesignElement | TextDesignElement;

export interface SectionDesignState {
  sectionId: SectionId;
  label: string;
  backgroundColor: string;
  elements: DesignElement[];
  previewDataUrl?: string;
}

export interface PricingLineItem {
  label: string;
  amount: number;
}

export interface PricingBreakdown {
  basePrice: number;
  variantPrice: number;
  wallCost: number;
  customizationCost: number;
  totalPrice: number;
  sku: string;
  variantId: string;
  currency: 'USD';
  lineItems: PricingLineItem[];
}

export interface TentConfiguration {
  configurationId: string;
  productId: string;
  productName: string;
  dimensions: string;
  frameOption: FrameOption;
  frameFinish: FrameFinish;
  sideWallOption: SideWallOption;
  halfWallOption: HalfWallOption;
  quantity: number;
  rushArtworkCheck: boolean;
  sections: Record<SectionId, SectionDesignState>;
  pricing: PricingBreakdown | null;
  createdAt: string;
}

export interface PricingRequest {
  productId: string;
  frameOption: FrameOption;
  sideWallOption: SideWallOption;
  halfWallOption: HalfWallOption;
  customizedSectionsCount: number;
  totalElementsCount: number;
  rushArtworkCheck?: boolean;
}

export interface ShopifyCartLineItem {
  variantId: string;
  quantity: number;
  properties: Record<string, string>;
}

export interface ShopifyCartResponse {
  success: boolean;
  cartId: string;
  checkoutUrl: string;
  lineItem: ShopifyCartLineItem;
  verifiedTotal: number;
  currency: 'USD';
  message: string;
  timestamp: string;
}

export const SECTION_METADATA: {
  id: SectionId;
  label: string;
  shortLabel: string;
  description: string;
  supports2DEditor: boolean;
}[] = [
  {
    id: 'frame',
    label: 'Product / Frame',
    shortLabel: 'Frame',
    description: '40mm Hex Aluminum Frame, Canopy-Only, or Light-Up Frame',
    supports2DEditor: false,
  },
  {
    id: 'roof',
    label: 'Roof',
    shortLabel: 'Roof',
    description: '600D polyester canopy peak & top panels',
    supports2DEditor: true,
  },
  {
    id: 'frontValance',
    label: 'Front Valance',
    shortLabel: 'Front',
    description: 'Front-facing valance banner & logo area',
    supports2DEditor: true,
  },
  {
    id: 'backPanel',
    label: 'Back Panel',
    shortLabel: 'Back',
    description: 'Rear canopy slope & valance',
    supports2DEditor: true,
  },
  {
    id: 'leftPanel',
    label: 'Left Panel',
    shortLabel: 'Left',
    description: 'Left side canopy slope & valance',
    supports2DEditor: true,
  },
  {
    id: 'rightPanel',
    label: 'Right Panel',
    shortLabel: 'Right',
    description: 'Right side canopy slope & valance',
    supports2DEditor: true,
  },
  {
    id: 'sideWalls',
    label: 'Side Walls',
    shortLabel: 'Side Walls',
    description: '10ft full-height zippered walls (single or double-sided)',
    supports2DEditor: true,
  },
  {
    id: 'halfWalls',
    label: 'Half Walls',
    shortLabel: 'Half Walls',
    description: 'Set of two half-height booth walls with rail bars',
    supports2DEditor: true,
  },
];
