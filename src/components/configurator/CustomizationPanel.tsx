import { Palette, Sliders, Sparkles } from 'lucide-react';
import { useConfiguratorStore } from '../../store/configuratorStore';
import {
  FrameFinish,
  FrameOption,
  HalfWallOption,
  SECTION_METADATA,
  SideWallOption,
} from '../../types/configurator';

const FRAME_OPTIONS: { id: FrameOption; title: string; subtitle: string }[] = [
  {
    id: "10'x10' Canopy with Frame",
    title: "10'x10' Canopy with Frame",
    subtitle: 'Heavy-duty commercial frame + roller bag, ropes & stakes',
  },
  {
    id: "10'x10' Canopy Only (No Frame)",
    title: "10'x10' Canopy Only (No Frame)",
    subtitle: 'Replacement 600D dye-sublimated top for existing 10x10 frame',
  },
  {
    id: "10'x10' Canopy with Light Up Frame",
    title: "10'x10' Canopy with Light Up Frame",
    subtitle: 'Illuminated 40mm hex frame for night & indoor events',
  },
];

const FRAME_FINISHES: { id: FrameFinish; label: string; hex: string }[] = [
  { id: 'silver', label: 'Anodized Silver', hex: '#cbd5e1' },
  { id: 'matte-black', label: 'Matte Black', hex: '#1e293b' },
  { id: 'white', label: 'Powder White', hex: '#f8fafc' },
];

const SIDE_WALL_OPTIONS: { id: SideWallOption; label: string }[] = [
  { id: 'None', label: 'None' },
  {
    id: '(1) 10ft Side Wall: Single Sided Print',
    label: '(1) 10ft Side Wall: Single Sided Print',
  },
  {
    id: '(1) 10ft Side Wall: Double Sided Print',
    label: '(1) 10ft Side Wall: Double Sided Print',
  },
  {
    id: '(3) 10ft Side Walls: Single Sided Print',
    label: '(3) 10ft Side Walls: Single Sided Print',
  },
  {
    id: '(3) 10ft Side Walls: Double Sided Print',
    label: '(3) 10ft Side Walls: Double Sided Print',
  },
];

const HALF_WALL_OPTIONS: { id: HalfWallOption; label: string }[] = [
  { id: 'None', label: 'None' },
  {
    id: 'Half Walls (Set of 2): Single Sided Print',
    label: 'Half Walls (Set of 2): Single Sided Print',
  },
  {
    id: 'Half Walls (Set of 2): Double Sided Print',
    label: 'Half Walls (Set of 2): Double Sided Print',
  },
];

export function CustomizationPanel() {
  const frameOption = useConfiguratorStore((s) => s.frameOption);
  const setFrameOption = useConfiguratorStore((s) => s.setFrameOption);
  const frameFinish = useConfiguratorStore((s) => s.frameFinish);
  const setFrameFinish = useConfiguratorStore((s) => s.setFrameFinish);
  const sideWallOption = useConfiguratorStore((s) => s.sideWallOption);
  const setSideWallOption = useConfiguratorStore((s) => s.setSideWallOption);
  const halfWallOption = useConfiguratorStore((s) => s.halfWallOption);
  const setHalfWallOption = useConfiguratorStore((s) => s.setHalfWallOption);

  const activeSection = useConfiguratorStore((s) => s.activeSection);
  const setActiveSection = useConfiguratorStore((s) => s.setActiveSection);
  const setEditorMode = useConfiguratorStore((s) => s.setEditorMode);
  const sections = useConfiguratorStore((s) => s.sections);
  const applyColorToSections = useConfiguratorStore((s) => s.applyColorToSections);

  const isThreeSideWalls =
    sideWallOption === '(3) 10ft Side Walls: Single Sided Print' ||
    sideWallOption === '(3) 10ft Side Walls: Double Sided Print';

  const isSideWallDoubleSided =
    sideWallOption === '(1) 10ft Side Wall: Double Sided Print' ||
    sideWallOption === '(3) 10ft Side Walls: Double Sided Print';

  const isHalfWallDoubleSided =
    halfWallOption === 'Half Walls (Set of 2): Double Sided Print';

  const open2DEditor = (sectionId: typeof activeSection) => {
    setActiveSection(sectionId);
    setEditorMode('2d');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Product / Frame */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <Sliders className="h-4 w-4 text-slate-700" />
          <h2 className="text-sm font-semibold text-slate-900">1. Product / Frame</h2>
        </div>

        <div className="flex flex-col gap-2">
          {FRAME_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFrameOption(opt.id)}
              className={`rounded-lg border p-3 text-left transition ${
                frameOption === opt.id
                  ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-semibold text-slate-900">{opt.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{opt.subtitle}</p>
            </button>
          ))}
        </div>

        {frameOption !== "10'x10' Canopy Only (No Frame)" && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            <p className="mb-2 text-xs font-medium text-slate-700">Frame Finish</p>
            <div className="flex flex-wrap gap-2">
              {FRAME_FINISHES.map((fin) => (
                <button
                  key={fin.id}
                  type="button"
                  onClick={() => setFrameFinish(fin.id)}
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                    frameFinish === fin.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-slate-300"
                    style={{ backgroundColor: fin.hex }}
                  />
                  {fin.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 2-6. Canopy Panels */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">
              2. Canopy Panels &amp; Valances
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">600D Dye-Sub</span>
        </div>

        {/* Quick apply-all convenience buttons */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              applyColorToSections(
                ['roof', 'backPanel', 'leftPanel', 'rightPanel'],
                sections[activeSection]?.backgroundColor || '#1e293b'
              )
            }
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
          >
            Apply color to all peaks
          </button>
          <button
            type="button"
            onClick={() =>
              applyColorToSections(
                ['frontValance'],
                sections[activeSection]?.backgroundColor || '#1e293b'
              )
            }
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
          >
            Apply color to all valances
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {SECTION_METADATA.filter((m) => m.supports2DEditor).map((meta) => {
            const sec = sections[meta.id];
            const isSelected = activeSection === meta.id;
            const isSideWallLocked =
              meta.id === 'sideWalls' && sideWallOption === 'None';
            const isHalfWallLocked =
              meta.id === 'halfWalls' && halfWallOption === 'None';
            const isLocked = isSideWallLocked || isHalfWallLocked;

            return (
              <div
                key={meta.id}
                className={`flex items-center justify-between rounded-lg border p-2.5 transition ${
                  isLocked
                    ? 'border-slate-100 bg-slate-50/70 opacity-75'
                    : isSelected
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-6 w-6 rounded-md border border-slate-300 shadow-2xs"
                    style={{ backgroundColor: sec.backgroundColor }}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-slate-900">{meta.label}</p>
                      {meta.id === 'sideWalls' &&
                        !isSideWallLocked &&
                        isSideWallDoubleSided && (
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                            Double-Sided
                          </span>
                        )}
                      {meta.id === 'halfWalls' &&
                        !isHalfWallLocked &&
                        isHalfWallDoubleSided && (
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                            Double-Sided
                          </span>
                        )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {isSideWallLocked
                        ? 'Enable in Side Walls'
                        : isHalfWallLocked
                          ? 'Enable in Half Walls'
                          : `${sec.elements.length} element${sec.elements.length === 1 ? '' : 's'}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => open2DEditor(meta.id)}
                  className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {isLocked ? 'Locked' : 'Customize'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 & 8. Side Walls & Half Walls */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-slate-700" />
          <h2 className="text-sm font-semibold text-slate-900">
            3. Side Walls &amp; Half Walls
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700">Side Walls</label>
              {sideWallOption !== 'None' && (
                <button
                  type="button"
                  onClick={() => open2DEditor('sideWalls')}
                  className="text-[11px] font-medium text-blue-600 hover:underline"
                >
                  Edit Side Wall Art
                </button>
              )}
            </div>
            <select
              value={sideWallOption}
              onChange={(e) => setSideWallOption(e.target.value as SideWallOption)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
            >
              {SIDE_WALL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700">Half Walls</label>
              {halfWallOption !== 'None' && (
                <button
                  type="button"
                  onClick={() => open2DEditor('halfWalls')}
                  className="text-[11px] font-medium text-blue-600 hover:underline"
                >
                  Edit Half Wall Art
                </button>
              )}
            </div>
            <select
              value={halfWallOption}
              onChange={(e) => setHalfWallOption(e.target.value as HalfWallOption)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
            >
              {HALF_WALL_OPTIONS.map((opt) => {
                const disabled = isThreeSideWalls && opt.id !== 'None';
                return (
                  <option key={opt.id} value={opt.id} disabled={disabled}>
                    {opt.label}
                    {disabled ? ' (Not available with 3 full side walls)' : ''}
                  </option>
                );
              })}
            </select>
            {isThreeSideWalls && (
              <p className="mt-1 text-[11px] text-amber-700">
                Not available with 3 full side walls
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
