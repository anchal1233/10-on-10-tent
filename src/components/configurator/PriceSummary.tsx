import { useEffect, useState } from 'react';
import { CheckCircle2, FileDown, Loader2, ShoppingCart } from 'lucide-react';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { calculatePricing } from '../../services/pricingService';
import { addToShopifyCart } from '../../services/shopifyService';
import { generateProductionPDF } from '../../utils/pdfGenerator';
import { ShopifyCartResponse } from '../../types/configurator';

export function PriceSummary() {
  const productId = useConfiguratorStore((s) => s.productId);
  const frameOption = useConfiguratorStore((s) => s.frameOption);
  const sideWallOption = useConfiguratorStore((s) => s.sideWallOption);
  const halfWallOption = useConfiguratorStore((s) => s.halfWallOption);
  const quantity = useConfiguratorStore((s) => s.quantity);
  const setQuantity = useConfiguratorStore((s) => s.setQuantity);
  const rushArtworkCheck = useConfiguratorStore((s) => s.rushArtworkCheck);
  const setRushArtworkCheck = useConfiguratorStore((s) => s.setRushArtworkCheck);
  const sections = useConfiguratorStore((s) => s.sections);

  const pricing = useConfiguratorStore((s) => s.pricing);
  const pricingLoading = useConfiguratorStore((s) => s.pricingLoading);
  const pricingError = useConfiguratorStore((s) => s.pricingError);
  const setPricing = useConfiguratorStore((s) => s.setPricing);
  const setPricingLoading = useConfiguratorStore((s) => s.setPricingLoading);
  const setPricingError = useConfiguratorStore((s) => s.setPricingError);
  const getSerializableConfiguration = useConfiguratorStore(
    (s) => s.getSerializableConfiguration
  );

  const [cartLoading, setCartLoading] = useState(false);
  const [cartResult, setCartResult] = useState<ShopifyCartResponse | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Recalculate pricing whenever configuration changes
  useEffect(() => {
    let cancelled = false;
    const customizedSections = Object.values(sections).filter(
      (s) => s.backgroundColor !== '#ffffff' || s.elements.length > 0
    );
    const totalElementsCount = customizedSections.reduce(
      (acc, s) => acc + s.elements.length,
      0
    );

    setPricingLoading(true);
    calculatePricing({
      productId,
      frameOption,
      sideWallOption,
      halfWallOption,
      customizedSectionsCount: customizedSections.length,
      totalElementsCount,
      rushArtworkCheck,
    })
      .then((res) => {
        if (!cancelled) {
          setPricing(res);
          setPricingLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPricingError(err instanceof Error ? err.message : 'Pricing error');
          setPricingLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    productId,
    frameOption,
    sideWallOption,
    halfWallOption,
    rushArtworkCheck,
    sections,
    setPricing,
    setPricingLoading,
    setPricingError,
  ]);

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const canvas = document.querySelector<HTMLCanvasElement>('#tent-3d-canvas canvas');
      const screenshot3D = canvas ? canvas.toDataURL('image/png') : null;
      const config = getSerializableConfiguration();
      await generateProductionPDF(config, screenshot3D);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setCartLoading(true);
    setCartError(null);
    setCartResult(null);
    try {
      const config = getSerializableConfiguration();
      const res = await addToShopifyCart(config);
      setCartResult(res);
    } catch (err: unknown) {
      setCartError(err instanceof Error ? err.message : 'Failed to add to cart');
    } finally {
      setCartLoading(false);
    }
  };

  return (
    <div className="sticky bottom-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Price Breakdown
        </span>
        {pricingLoading && (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
        )}
      </div>

      {pricingError && (
        <p className="mb-2 rounded bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
          {pricingError}
        </p>
      )}

      {pricing && (
        <div className="space-y-1.5 border-b border-slate-100 pb-3 text-xs">
          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>SKU</span>
            <span className="font-mono font-medium text-slate-700">{pricing.sku}</span>
          </div>
          {pricing.lineItems.map((item) => (
            <div key={item.label} className="flex justify-between text-slate-600">
              <span className="pr-2">{item.label}</span>
              <span className="font-medium text-slate-900">
                ${item.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Optional Rush Artwork Check & Quantity */}
      <div className="my-2.5 space-y-2 border-b border-slate-100 pb-2.5 text-xs">
        <label className="flex cursor-pointer items-center justify-between text-slate-700">
          <span>Rush Artwork Check (+$35.00 mock)</span>
          <input
            type="checkbox"
            checked={rushArtworkCheck}
            onChange={(e) => setRushArtworkCheck(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
          />
        </label>
        <div className="flex items-center justify-between">
          <span className="text-slate-700">Quantity</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="h-6 w-6 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              -
            </button>
            <span className="w-6 text-center font-semibold text-slate-900">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="h-6 w-6 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="my-3 flex items-baseline justify-between">
        <span className="text-sm font-semibold text-slate-900">Estimated Total</span>
        <span className="text-xl font-bold text-slate-900">
          {pricing ? `$${(pricing.totalPrice * quantity).toFixed(2)} USD` : '—'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={cartLoading || pricingLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {cartLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingCart className="h-4 w-4" />
          )}
          Add custom tent to cart
        </button>

        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={pdfLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {pdfLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileDown className="h-3.5 w-3.5" />
          )}
          Download Production PDF
        </button>
      </div>

      {cartError && (
        <p className="mt-2 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {cartError}
        </p>
      )}

      {cartResult && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
          <div className="flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Added to Mock Shopify Cart
          </div>
          <p className="mt-1 text-[11px] text-emerald-800">
            Cart ID: <span className="font-mono">{cartResult.cartId}</span> • Total: $
            {cartResult.verifiedTotal.toFixed(2)} {cartResult.currency}
          </p>
        </div>
      )}
    </div>
  );
}
