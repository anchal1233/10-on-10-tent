import {
  ShopifyCartLineItem,
  ShopifyCartResponse,
  TentConfiguration,
} from '../types/configurator';
import { calculatePricing } from './pricingService';

/**
 * Mock Shopify Cart Integration Service (/cart/add.js)
 * Uses authoritative pricingService for exact SKU, variant_id, and total verification.
 */

export async function addToShopifyCart(
  config: TentConfiguration
): Promise<ShopifyCartResponse> {
  if (!config.configurationId || !config.productId) {
    throw new Error('Invalid configuration: missing configurationId or productId.');
  }

  const customizedSections = Object.values(config.sections).filter(
    (s) => s.backgroundColor !== '#ffffff' || s.elements.length > 0
  );
  const totalElementsCount = customizedSections.reduce(
    (acc, s) => acc + s.elements.length,
    0
  );

  const verifiedPricing = await calculatePricing({
    productId: config.productId,
    frameOption: config.frameOption,
    sideWallOption: config.sideWallOption,
    halfWallOption: config.halfWallOption,
    customizedSectionsCount: customizedSections.length,
    totalElementsCount,
    rushArtworkCheck: config.rushArtworkCheck,
  });

  // Serializable configuration JSON (no Fabric/Three objects, no large data URLs)
  const serializableConfig = {
    configurationId: config.configurationId,
    productId: config.productId,
    productName: config.productName,
    sku: verifiedPricing.sku,
    variantId: verifiedPricing.variantId,
    frameOption: config.frameOption,
    frameFinish: config.frameFinish,
    sideWallOption: config.sideWallOption,
    halfWallOption: config.halfWallOption,
    quantity: config.quantity,
    rushArtworkCheck: config.rushArtworkCheck,
    sections: Object.fromEntries(
      Object.entries(config.sections).map(([k, v]) => [
        k,
        {
          sectionId: v.sectionId,
          label: v.label,
          backgroundColor: v.backgroundColor,
          elementsCount: v.elements.length,
        },
      ])
    ),
  };

  const properties: Record<string, string> = {
    _config_id: config.configurationId,
    'Frame Option': config.frameOption,
    'Side Walls': config.sideWallOption,
    'Half Walls': config.halfWallOption,
    'Customized Sections':
      customizedSections.map((s) => s.label).join(', ') || 'Default White',
    _pricing_breakdown: JSON.stringify({
      basePrice: verifiedPricing.basePrice,
      variantPrice: verifiedPricing.variantPrice,
      wallCost: verifiedPricing.wallCost,
      customizationCost: verifiedPricing.customizationCost,
      totalPrice: verifiedPricing.totalPrice,
      sku: verifiedPricing.sku,
      currency: verifiedPricing.currency,
    }),
    _configuration_json: JSON.stringify(serializableConfig),
    _pdf_ready: 'true',
  };

  const quantity = Math.max(1, config.quantity || 1);

  const lineItem: ShopifyCartLineItem = {
    variantId: verifiedPricing.variantId,
    quantity,
    properties,
  };

  // Simulate Shopify /cart/add.js latency
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
    cartId: `mock-cart-${Date.now().toString(36)}`,
    checkoutUrl: `https://mvpvisuals.com/cart?config=${encodeURIComponent(config.configurationId)}`,
    lineItem,
    verifiedTotal: verifiedPricing.totalPrice * quantity,
    currency: 'USD',
    message: `Added ${quantity}× ${verifiedPricing.sku} to mock Shopify cart.`,
    timestamp: new Date().toISOString(),
  };
}
