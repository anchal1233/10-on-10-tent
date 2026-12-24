import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  ImagePlus,
  Redo2,
  RotateCcw,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { useConfiguratorStore } from '../../store/configuratorStore';
import {
  DesignElement,
  ImageDesignElement,
  SECTION_METADATA,
  SectionId,
  TextDesignElement,
} from '../../types/configurator';

const PRESET_COLORS = [
  '#ffffff',
  '#0f172a',
  '#dc2626',
  '#2563eb',
  '#16a34a',
  '#eab308',
  '#9333ea',
  '#ea580c',
];

const FONT_FAMILIES = ['Inter', 'Arial', 'Georgia', 'Impact', 'Courier New'];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function CanvasEditor() {
  const activeSection = useConfiguratorStore((s) => s.activeSection);
  const setActiveSection = useConfiguratorStore((s) => s.setActiveSection);
  const section = useConfiguratorStore((s) => s.sections[s.activeSection]);
  const updateSectionColor = useConfiguratorStore((s) => s.updateSectionColor);
  const updateSectionElements = useConfiguratorStore((s) => s.updateSectionElements);
  const updateSectionPreview = useConfiguratorStore((s) => s.updateSectionPreview);
  const resetSection = useConfiguratorStore((s) => s.resetSection);

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'text' | 'image' | null>(null);
  const [textValue, setTextValue] = useState('');
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState(32);
  const [fontColor, setFontColor] = useState('#0f172a');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');

  // Undo/Redo history per section
  const historyRef = useRef<Record<string, string[]>>({});
  const historyIndexRef = useRef<Record<string, number>>({});
  const isRestoringRef = useRef(false);

  const syncToStore = useCallback(
    (fc: fabric.Canvas, secId: SectionId) => {
      if (isRestoringRef.current) return;

      const objects = fc.getObjects();
      const elements: DesignElement[] = objects.map((obj, idx) => {
        const id = (obj as unknown as { dataId?: string }).dataId || `el-${idx}`;
        if (obj instanceof fabric.IText || obj instanceof fabric.Textbox) {
          const el: TextDesignElement = {
            id,
            type: 'text',
            x: obj.left ?? 0,
            y: obj.top ?? 0,
            scaleX: obj.scaleX ?? 1,
            scaleY: obj.scaleY ?? 1,
            angle: obj.angle ?? 0,
            text: obj.text ?? '',
            fontFamily: obj.fontFamily ?? 'Inter',
            fontSize: obj.fontSize ?? 32,
            fill: typeof obj.fill === 'string' ? obj.fill : '#0f172a',
            textAlign: (obj.textAlign as 'left' | 'center' | 'right') ?? 'center',
          };
          return el;
        }
        const imgEl: ImageDesignElement = {
          id,
          type: 'image',
          x: obj.left ?? 0,
          y: obj.top ?? 0,
          scaleX: obj.scaleX ?? 1,
          scaleY: obj.scaleY ?? 1,
          angle: obj.angle ?? 0,
          src: (obj as unknown as { dataSrc?: string }).dataSrc || '',
          name: (obj as unknown as { dataName?: string }).dataName || 'Logo',
          width: obj.width ?? 100,
          height: obj.height ?? 100,
        };
        return imgEl;
      });

      updateSectionElements(secId, elements);
      const dataUrl = fc.toDataURL({ format: 'png', multiplier: 1 });
      updateSectionPreview(secId, dataUrl);

      // Push to undo history
      const json = JSON.stringify(fc.toJSON());
      const hist = historyRef.current[secId] || [];
      const idx = historyIndexRef.current[secId] ?? -1;
      const nextHist = hist.slice(0, idx + 1);
      nextHist.push(json);
      historyRef.current[secId] = nextHist;
      historyIndexRef.current[secId] = nextHist.length - 1;
    },
    [updateSectionElements, updateSectionPreview]
  );

  // Initialize Fabric.js canvas once
  useEffect(() => {
    if (!canvasElRef.current) return;
    const fc = new fabric.Canvas(canvasElRef.current, {
      width: 520,
      height: 360,
      backgroundColor: section.backgroundColor || '#ffffff',
      preserveObjectStacking: true,
    });
    fabricRef.current = fc;

    const handleSelection = () => {
      const active = fc.getActiveObject();
      if (active instanceof fabric.IText || active instanceof fabric.Textbox) {
        setSelectedType('text');
        setTextValue(active.text ?? '');
        setFontFamily(active.fontFamily ?? 'Inter');
        setFontSize(active.fontSize ?? 32);
        setFontColor(typeof active.fill === 'string' ? active.fill : '#0f172a');
        setTextAlign((active.textAlign as 'left' | 'center' | 'right') ?? 'center');
      } else if (active) {
        setSelectedType('image');
      } else {
        setSelectedType(null);
      }
    };

    fc.on('selection:created', handleSelection);
    fc.on('selection:updated', handleSelection);
    fc.on('selection:cleared', () => setSelectedType(null));

    return () => {
      fc.dispose();
      fabricRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load active section into Fabric canvas when activeSection changes
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;

    const onModified = () => syncToStore(fc, activeSection);
    fc.on('object:modified', onModified);
    fc.on('text:changed', onModified);

    isRestoringRef.current = true;
    fc.clear();
    fc.backgroundColor = section.backgroundColor || '#ffffff';

    const loadElements = async () => {
      for (const el of section.elements) {
        if (el.type === 'text') {
          const textObj = new fabric.IText(el.text, {
            left: el.x,
            top: el.y,
            scaleX: el.scaleX,
            scaleY: el.scaleY,
            angle: el.angle,
            fontFamily: el.fontFamily,
            fontSize: el.fontSize,
            fill: el.fill,
            textAlign: el.textAlign,
          });
          (textObj as unknown as { dataId: string }).dataId = el.id;
          fc.add(textObj);
        } else if (el.type === 'image' && el.src) {
          try {
            const imgObj = await fabric.FabricImage.fromURL(el.src, {
              crossOrigin: 'anonymous',
            });
            imgObj.set({
              left: el.x,
              top: el.y,
              scaleX: el.scaleX,
              scaleY: el.scaleY,
              angle: el.angle,
            });
            (imgObj as unknown as { dataId: string }).dataId = el.id;
            (imgObj as unknown as { dataSrc: string }).dataSrc = el.src;
            (imgObj as unknown as { dataName: string }).dataName = el.name;
            fc.add(imgObj);
          } catch {
            // Ignore failed image reload
          }
        }
      }
      fc.renderAll();
      isRestoringRef.current = false;
    };

    loadElements();

    return () => {
      fc.off('object:modified', onModified);
      fc.off('text:changed', onModified);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  // Update canvas background color when section.backgroundColor changes
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    fc.backgroundColor = section.backgroundColor || '#ffffff';
    fc.renderAll();
    const dataUrl = fc.toDataURL({ format: 'png', multiplier: 1 });
    updateSectionPreview(activeSection, dataUrl);
  }, [section.backgroundColor, activeSection, updateSectionPreview]);

  const handleAddText = () => {
    const fc = fabricRef.current;
    if (!fc) return;
    const textObj = new fabric.IText('YOUR LOGO TEXT', {
      left: 160,
      top: 150,
      fontFamily: 'Inter',
      fontSize: 32,
      fill: '#0f172a',
      textAlign: 'center',
    });
    (textObj as unknown as { dataId: string }).dataId = `txt-${Date.now()}`;
    fc.add(textObj);
    fc.setActiveObject(textObj);
    fc.renderAll();
    syncToStore(fc, activeSection);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setUploadError('Invalid file type. Please upload JPG, PNG, or WebP.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File is too large. Maximum size is 5 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const fc = fabricRef.current;
      if (!fc) return;

      const imgObj = await fabric.FabricImage.fromURL(dataUrl);
      const maxDim = 180;
      const scale = Math.min(
        maxDim / (imgObj.width || maxDim),
        maxDim / (imgObj.height || maxDim),
        1
      );
      imgObj.set({
        left: 170,
        top: 90,
        scaleX: scale,
        scaleY: scale,
      });
      (imgObj as unknown as { dataId: string }).dataId = `img-${Date.now()}`;
      (imgObj as unknown as { dataSrc: string }).dataSrc = dataUrl;
      (imgObj as unknown as { dataName: string }).dataName = file.name;
      fc.add(imgObj);
      fc.setActiveObject(imgObj);
      fc.renderAll();
      syncToStore(fc, activeSection);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateActiveTextProp = (
    prop: 'text' | 'fontFamily' | 'fontSize' | 'fill' | 'textAlign',
    value: string | number
  ) => {
    const fc = fabricRef.current;
    const active = fc?.getActiveObject();
    if (!fc || !(active instanceof fabric.IText || active instanceof fabric.Textbox)) return;
    active.set(prop, value);
    fc.renderAll();
    syncToStore(fc, activeSection);
  };

  const handleDuplicate = async () => {
    const fc = fabricRef.current;
    const active = fc?.getActiveObject();
    if (!fc || !active) return;
    const cloned = await active.clone();
    cloned.set({
      left: (active.left ?? 0) + 20,
      top: (active.top ?? 0) + 20,
    });
    (cloned as unknown as { dataId: string }).dataId = `dup-${Date.now()}`;
    fc.add(cloned);
    fc.setActiveObject(cloned);
    fc.renderAll();
    syncToStore(fc, activeSection);
  };

  const handleDelete = () => {
    const fc = fabricRef.current;
    const active = fc?.getActiveObjects();
    if (!fc || !active || active.length === 0) return;
    active.forEach((obj) => fc.remove(obj));
    fc.discardActiveObject();
    fc.renderAll();
    syncToStore(fc, activeSection);
  };

  const handleUndo = async () => {
    const fc = fabricRef.current;
    const hist = historyRef.current[activeSection] || [];
    const idx = historyIndexRef.current[activeSection] ?? -1;
    if (!fc || idx <= 0) return;

    const prevIdx = idx - 1;
    historyIndexRef.current[activeSection] = prevIdx;
    isRestoringRef.current = true;
    await fc.loadFromJSON(hist[prevIdx]);
    fc.renderAll();
    isRestoringRef.current = false;
    const dataUrl = fc.toDataURL({ format: 'png', multiplier: 1 });
    updateSectionPreview(activeSection, dataUrl);
  };

  const handleRedo = async () => {
    const fc = fabricRef.current;
    const hist = historyRef.current[activeSection] || [];
    const idx = historyIndexRef.current[activeSection] ?? -1;
    if (!fc || idx >= hist.length - 1) return;

    const nextIdx = idx + 1;
    historyIndexRef.current[activeSection] = nextIdx;
    isRestoringRef.current = true;
    await fc.loadFromJSON(hist[nextIdx]);
    fc.renderAll();
    isRestoringRef.current = false;
    const dataUrl = fc.toDataURL({ format: 'png', multiplier: 1 });
    updateSectionPreview(activeSection, dataUrl);
  };

  const handleResetSection = () => {
    const fc = fabricRef.current;
    if (fc) {
      fc.clear();
      fc.backgroundColor = '#ffffff';
      fc.renderAll();
    }
    resetSection(activeSection);
  };

  const editableSections = SECTION_METADATA.filter((m) => m.supports2DEditor);

  return (
    <div className="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3">
        {editableSections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => setActiveSection(sec.id)}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              activeSection === sec.id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {sec.shortLabel}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Upload Logo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleAddText}
            className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Type className="h-3.5 w-3.5" />
            Add Text
          </button>

          <button
            type="button"
            onClick={handleDuplicate}
            disabled={!selectedType}
            title="Duplicate Selected"
            className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={!selectedType}
            title="Delete Selected"
            className="rounded-md border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            title="Undo"
            className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            title="Redo"
            className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetSection}
            title="Reset Section"
            className="flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="rounded-md bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
          {uploadError}
        </p>
      )}

      {/* Background Color Picker */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-600">Panel Color:</span>
        <div className="flex items-center gap-1.5">
          {PRESET_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => updateSectionColor(activeSection, hex)}
              className={`h-5 w-5 rounded-full border transition ${
                section.backgroundColor === hex
                  ? 'scale-110 border-slate-900 ring-2 ring-slate-900/20'
                  : 'border-slate-300'
              }`}
              style={{ backgroundColor: hex }}
              aria-label={`Set color ${hex}`}
            />
          ))}
          <input
            type="color"
            value={section.backgroundColor}
            onChange={(e) => updateSectionColor(activeSection, e.target.value)}
            className="h-6 w-7 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            title="Custom Color"
          />
        </div>
      </div>

      {/* Selected Text Controls */}
      {selectedType === 'text' && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <input
            type="text"
            value={textValue}
            onChange={(e) => {
              setTextValue(e.target.value);
              updateActiveTextProp('text', e.target.value);
            }}
            className="w-36 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            placeholder="Edit text..."
          />
          <select
            value={fontFamily}
            onChange={(e) => {
              setFontFamily(e.target.value);
              updateActiveTextProp('fontFamily', e.target.value);
            }}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={10}
            max={120}
            value={fontSize}
            onChange={(e) => {
              const size = Number(e.target.value) || 24;
              setFontSize(size);
              updateActiveTextProp('fontSize', size);
            }}
            className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
          <input
            type="color"
            value={fontColor}
            onChange={(e) => {
              setFontColor(e.target.value);
              updateActiveTextProp('fill', e.target.value);
            }}
            className="h-6 w-7 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
          />
          <div className="flex items-center rounded border border-slate-300 bg-white">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                type="button"
                onClick={() => {
                  setTextAlign(align);
                  updateActiveTextProp('textAlign', align);
                }}
                className={`p-1 ${
                  textAlign === align ? 'bg-slate-200 text-slate-900' : 'text-slate-500'
                }`}
              >
                {align === 'left' && <AlignLeft className="h-3.5 w-3.5" />}
                {align === 'center' && <AlignCenter className="h-3.5 w-3.5" />}
                {align === 'right' && <AlignRight className="h-3.5 w-3.5" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fabric.js Canvas Area */}
      <div className="flex flex-1 items-center justify-center overflow-auto rounded-lg border border-dashed border-slate-300 bg-slate-100 p-3">
        <canvas ref={canvasElRef} className="rounded shadow-sm" />
      </div>
    </div>
  );
}
