import { Box, Layers } from 'lucide-react';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { ProductPreview } from './ProductPreview';
import { CanvasEditor } from '../editor/CanvasEditor';
import { CustomizationPanel } from './CustomizationPanel';
import { PriceSummary } from './PriceSummary';

export function ConfiguratorLayout({ isEmbed = false }: { isEmbed?: boolean }) {
  const productName = useConfiguratorStore((s) => s.productName);
  const configurationId = useConfiguratorStore((s) => s.configurationId);
  const editorMode = useConfiguratorStore((s) => s.editorMode);
  const setEditorMode = useConfiguratorStore((s) => s.setEditorMode);
  const pricing = useConfiguratorStore((s) => s.pricing);

  const displayPrice = pricing ? pricing.totalPrice : 849;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header (simplified in embed mode) */}
      {!isEmbed && (
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                    {productName}
                  </h1>
                  <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
                    ${displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  ID: <span className="font-mono">{configurationId}</span>
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setEditorMode('3d')}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    editorMode === '3d'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  3D Preview
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('2d')}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    editorMode === '2d'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Customize Your Tent
                </button>
              </div>
            </div>

            {/* Trust / Production Badges */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium">
                Production Time: 2 Business Days
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium">
                Delivery Date: 5–7 Business Days
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium">
                Quantity Discounts Available
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium">
                No Minimum Orders
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                Free Layouts &amp; No Setup Fees
              </span>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-12">
        {/* Left/Center: 3D Preview & 2D Editor */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          {isEmbed && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
              <span className="text-xs font-semibold text-slate-900">
                {productName}
              </span>
              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
                <button
                  type="button"
                  onClick={() => setEditorMode('3d')}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    editorMode === '3d' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  3D
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('2d')}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    editorMode === '2d' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  2D
                </button>
              </div>
            </div>
          )}

          <div className="h-[420px] sm:h-[520px] lg:h-[600px]">
            {editorMode === '3d' ? <ProductPreview /> : <CanvasEditor />}
          </div>
        </div>

        {/* Right: Customization Sidebar & Sticky Price Summary */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          <CustomizationPanel />
          <PriceSummary />
        </aside>
      </main>
    </div>
  );
}
