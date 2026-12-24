import {
  FrameOption,
  HalfWallOption,
  PricingBreakdown,
  PricingLineItem,
  PricingRequest,
  SideWallOption,
} from '../types/configurator';

/**
 * Authoritative 33-Variant Pricing Matrix & Dynamic Pricing Service
 * Matches MVP Visuals 10x10 Logo Canopy Tent Shopify variant matrix.
 */

export interface VariantPriceEntry {
  price: number;
  sku: string;
  variantId: string;
}

const FRAME_BASE_PRICES: Record<FrameOption, number> = {
  "10'x10' Canopy with Frame": 849,
  "10'x10' Canopy Only (No Frame)": 549,
  "10'x10' Canopy with Light Up Frame": 1249,
};

function makeKey(
  frame: FrameOption,
  sideWalls: SideWallOption,
  halfWalls: HalfWallOption
): string {
  return `${frame}|||${sideWalls}|||${halfWalls}`;
}

export const VARIANT_PRICING_MATRIX: Record<string, VariantPriceEntry> = {
  // A. 10'x10' Canopy with Frame
  [makeKey("10'x10' Canopy with Frame", 'None', 'None')]: {
    price: 849,
    sku: '10x10-CANOPY-WITH-FRAME',
    variantId: '4410029381001',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    'None',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1189,
    sku: '10x10-CANOPY-FRAME-SSHALFWALLS',
    variantId: '4410029381002',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    'None',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1285,
    sku: '10x10-CANOPY-FRAME-DSHALFWALLS',
    variantId: '4410029381003',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(1) 10ft Side Wall: Single Sided Print',
    'None'
  )]: {
    price: 1045,
    sku: '10x10-CANOPY-FRAME-SSFULLWALL',
    variantId: '4410029381004',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(1) 10ft Side Wall: Single Sided Print',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1385,
    sku: '10x10-CANOPY-FRAME-SSFULLWALL-SSHALFWALLS',
    variantId: '4410029381005',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(1) 10ft Side Wall: Single Sided Print',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1479,
    sku: '10x10-CANOPY-FRAME-SSFULLWALL-DSHALFWALLS',
    variantId: '4410029381006',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(3) 10ft Side Walls: Single Sided Print',
    'None'
  )]: {
    price: 1435,
    sku: '10x10-CANOPY-FRAME-3SSFULLWALLS',
    variantId: '4410029381007',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(1) 10ft Side Wall: Double Sided Print',
    'None'
  )]: {
    price: 1165,
    sku: '10x10-CANOPY-FRAME-DSFULLWALL',
    variantId: '4410029381008',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(1) 10ft Side Wall: Double Sided Print',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1467,
    sku: '10x10-CANOPY-FRAME-DSFULLWALL-SSHALFWALLS',
    variantId: '4410029381009',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(1) 10ft Side Wall: Double Sided Print',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1567,
    sku: '10x10-CANOPY-FRAME-DSFULLWALL-DSHALFWALLS',
    variantId: '4410029381010',
  },
  [makeKey(
    "10'x10' Canopy with Frame",
    '(3) 10ft Side Walls: Double Sided Print',
    'None'
  )]: {
    price: 1795,
    sku: '10x10-CANOPY-FRAME-3DSFULLWALLS',
    variantId: '4410029381011',
  },

  // B. 10'x10' Canopy Only (No Frame)
  [makeKey("10'x10' Canopy Only (No Frame)", 'None', 'None')]: {
    price: 549,
    sku: '10x10-CANOPY-ONLY',
    variantId: '4410029382001',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    'None',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 889,
    sku: '10x10-CANOPY-ONLY-SSHALFWALLS',
    variantId: '4410029382002',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    'None',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 985,
    sku: '10x10-CANOPY-ONLY-DSHALFWALLS',
    variantId: '4410029382003',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(1) 10ft Side Wall: Single Sided Print',
    'None'
  )]: {
    price: 745,
    sku: '10x10-CANOPY-ONLY-SSFULLWALL',
    variantId: '4410029382004',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(1) 10ft Side Wall: Single Sided Print',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1085,
    sku: '10x10-CANOPY-ONLY-SSFULLWALL-SSHALFWALLS',
    variantId: '4410029382005',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(1) 10ft Side Wall: Single Sided Print',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1179,
    sku: '10x10-CANOPY-ONLY-SSFULLWALL-DSHALFWALLS',
    variantId: '4410029382006',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(3) 10ft Side Walls: Single Sided Print',
    'None'
  )]: {
    price: 1135,
    sku: '10x10-CANOPY-ONLY-3SSFULLWALLS',
    variantId: '4410029382007',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(1) 10ft Side Wall: Double Sided Print',
    'None'
  )]: {
    price: 865,
    sku: '10x10-CANOPY-ONLY-DSFULLWALL',
    variantId: '4410029382008',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(1) 10ft Side Wall: Double Sided Print',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1097,
    sku: '10x10-CANOPY-ONLY-DSFULLWALL-SSHALFWALLS',
    variantId: '4410029382009',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(1) 10ft Side Wall: Double Sided Print',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1197,
    sku: '10x10-CANOPY-ONLY-DSFULLWALL-DSHALFWALLS',
    variantId: '4410029382010',
  },
  [makeKey(
    "10'x10' Canopy Only (No Frame)",
    '(3) 10ft Side Walls: Double Sided Print',
    'None'
  )]: {
    price: 1495,
    sku: '10x10-CANOPY-ONLY-3DSFULLWALLS',
    variantId: '4410029382011',
  },

  // C. 10'x10' Canopy with Light Up Frame
  [makeKey("10'x10' Canopy with Light Up Frame", 'None', 'None')]: {
    price: 1249,
    sku: '10x10-CANOPY-LIGHTUP-FRAME',
    variantId: '4410029383001',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    'None',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1589,
    sku: '10x10-CANOPY-LIGHTUP-SSHALFWALLS',
    variantId: '4410029383002',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    'None',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1685,
    sku: '10x10-CANOPY-LIGHTUP-DSHALFWALLS',
    variantId: '4410029383003',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(1) 10ft Side Wall: Single Sided Print',
    'None'
  )]: {
    price: 1445,
    sku: '10x10-CANOPY-LIGHTUP-SSFULLWALL',
    variantId: '4410029383004',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(1) 10ft Side Wall: Single Sided Print',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1785,
    sku: '10x10-CANOPY-LIGHTUP-SSFULLWALL-SSHALFWALLS',
    variantId: '4410029383005',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(1) 10ft Side Wall: Single Sided Print',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1879,
    sku: '10x10-CANOPY-LIGHTUP-SSFULLWALL-DSHALFWALLS',
    variantId: '4410029383006',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(3) 10ft Side Walls: Single Sided Print',
    'None'
  )]: {
    price: 1835,
    sku: '10x10-CANOPY-LIGHTUP-3SSFULLWALLS',
    variantId: '4410029383007',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(1) 10ft Side Wall: Double Sided Print',
    'None'
  )]: {
    price: 1565,
    sku: '10x10-CANOPY-LIGHTUP-DSFULLWALL',
    variantId: '4410029383008',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(1) 10ft Side Wall: Double Sided Print',
    'Half Walls (Set of 2): Single Sided Print'
  )]: {
    price: 1867,
    sku: '10x10-CANOPY-LIGHTUP-DSFULLWALL-SSHALFWALLS',
    variantId: '4410029383009',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(1) 10ft Side Wall: Double Sided Print',
    'Half Walls (Set of 2): Double Sided Print'
  )]: {
    price: 1967,
    sku: '10x10-CANOPY-LIGHTUP-DSFULLWALL-DSHALFWALLS',
    variantId: '4410029383010',
  },
  [makeKey(
    "10'x10' Canopy with Light Up Frame",
    '(3) 10ft Side Walls: Double Sided Print',
    'None'
  )]: {
    price: 2195,
    sku: '10x10-CANOPY-LIGHTUP-3DSFULLWALLS',
    variantId: '4410029383011',
  },
};

export async function calculatePricing(request: PricingRequest): Promise<PricingBreakdown> {
  // Simulate network latency of POST /api/pricing/calculate
  await new Promise((resolve) => setTimeout(resolve, 120));

  // Enforce 3-wall constraint at pricing level as well
  const effectiveHalfWalls: HalfWallOption =
    request.sideWallOption === '(3) 10ft Side Walls: Single Sided Print' ||
    request.sideWallOption === '(3) 10ft Side Walls: Double Sided Print'
      ? 'None'
      : request.halfWallOption;

  const key = makeKey(request.frameOption, request.sideWallOption, effectiveHalfWalls);
  const entry = VARIANT_PRICING_MATRIX[key] ?? {
    price: FRAME_BASE_PRICES[request.frameOption],
    sku: '10x10-CANOPY-WITH-FRAME',
    variantId: '4410029381001',
  };

  const basePrice = FRAME_BASE_PRICES[request.frameOption];
  const variantPrice = entry.price;
  const wallCost = Math.max(0, variantPrice - basePrice);

  // Configurable mock customization rules:
  // Free Layouts & No Setup Fees for standard 1-4 customized panels.
  // Mock add-on: $25 per extra custom panel print beyond 4 panels, plus optional $35 Rush Artwork Check.
  const extraPanels = Math.max(0, request.customizedSectionsCount - 4);
  const extraPanelCost = extraPanels * 25;
  const rushArtworkCost = request.rushArtworkCheck ? 35 : 0;
  const customizationCost = extraPanelCost + rushArtworkCost;

  const lineItems: PricingLineItem[] = [
    { label: request.frameOption, amount: basePrice },
  ];

  if (wallCost > 0) {
    const wallParts: string[] = [];
    if (request.sideWallOption !== 'None') wallParts.push(request.sideWallOption);
    if (effectiveHalfWalls !== 'None') wallParts.push(effectiveHalfWalls);
    lineItems.push({
      label: `Wall Add-Ons (${wallParts.join(' + ')})`,
      amount: wallCost,
    });
  }

  if (extraPanelCost > 0) {
    lineItems.push({
      label: `Extra Custom Panel Prints (${extraPanels} × $25 mock add-on)`,
      amount: extraPanelCost,
    });
  }

  if (rushArtworkCost > 0) {
    lineItems.push({
      label: 'Rush Artwork Check / Pantone Match (Mock Add-On)',
      amount: rushArtworkCost,
    });
  }

  const totalPrice = variantPrice + customizationCost;

  return {
    basePrice,
    variantPrice,
    wallCost,
    customizationCost,
    totalPrice,
    sku: entry.sku,
    variantId: entry.variantId,
    currency: 'USD',
    lineItems,
  };
}
