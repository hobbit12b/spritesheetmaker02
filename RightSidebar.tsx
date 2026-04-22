import React from 'react';
import { 
  Sparkles, 
  Eraser, 
  Pipette, 
  ChevronDown, 
  RotateCcw,
  MousePointer2,
  Undo2
} from 'lucide-react';
import { SpriteSheetSettings } from '../types';

interface LeftSidebarProps {
  settings: SpriteSheetSettings;
  onSettingsChange: (settings: SpriteSheetSettings) => void;
  onStartOver: () => void;
  onRemoveBackground: () => void;
  onUndo: () => void;
  canUndo: boolean;
  isProcessing: boolean;
}

export function LeftSidebar({ 
  settings, 
  onSettingsChange, 
  onStartOver, 
  onRemoveBackground, 
  onUndo,
  canUndo,
  isProcessing 
}: LeftSidebarProps) {
  const updateSetting = <K extends keyof SpriteSheetSettings>(key: K, value: SpriteSheetSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div className="w-80 bg-zinc-950 border-r border-zinc-800 flex flex-col h-full overflow-y-auto custom-scrollbar">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <h1 className="font-bold text-lg tracking-tight flex items-center gap-2">
          <span className="text-purple-500">SpriteMaster</span>
          <span className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 uppercase tracking-widest">V2</span>
        </h1>
        <div className="flex items-center gap-2">
          <button 
            onClick={onUndo}
            disabled={!canUndo}
            className={`p-1.5 rounded transition-colors ${canUndo ? 'text-zinc-400 hover:bg-zinc-800 hover:text-white' : 'text-zinc-800 cursor-not-allowed'}`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={16} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Background Removal Mode */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Background Removal</h3>
          <div className="grid grid-cols-1 gap-2">
            <button 
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-purple-500/50 bg-purple-500/10 transition-all gap-2"
            >
              <Eraser size={20} className="text-purple-400" />
              <div className="text-center">
                <div className="text-[10px] font-bold text-zinc-200">Classic Chroma</div>
                <div className="text-[8px] text-zinc-500">Any Color Background</div>
              </div>
            </button>
          </div>
          <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-lg">
            <p className="text-[10px] text-purple-300 leading-relaxed">
              Works with any solid color background. Removes any background color you pick — green, blue, red, or anything else.
            </p>
          </div>
        </section>

        {/* Chroma Key Color */}
        <section className="space-y-4">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Chroma Key Color</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div 
                className="w-10 h-10 rounded-lg border border-zinc-700 shadow-inner"
                style={{ backgroundColor: settings.chromaColor }}
              />
              <input 
                type="color"
                value={settings.chromaColor}
                onChange={(e) => updateSetting('chromaColor', e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </div>
            <button className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 text-zinc-400 transition-all">
              <Pipette size={18} />
            </button>
            <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-400 uppercase">
              {settings.chromaColor}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-medium text-zinc-400">
              <span>Tolerance</span>
              <span className="text-purple-400">{settings.chromaTolerance}</span>
            </div>
            <input
              type="range"
              min="1"
              max="255"
              value={settings.chromaTolerance}
              onChange={(e) => updateSetting('chromaTolerance', parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>
        </section>

        {/* Edge Chroma */}
        <section className="space-y-4 pt-4 border-t border-zinc-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-cyan-500 text-[10px] font-bold text-black flex items-center justify-center rounded">2</span>
              <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Edge Chroma</h3>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-medium text-zinc-400">
              <span>Passes</span>
              <span className="text-cyan-400">{settings.edgeChromaPasses}</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={settings.edgeChromaPasses}
              onChange={(e) => updateSetting('edgeChromaPasses', parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>
        </section>

        {/* Edge Smooth */}
        <section className="flex items-center justify-between pt-4 border-t border-zinc-900">
          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-zinc-800 bg-zinc-900 text-orange-500 focus:ring-orange-500"
              checked={settings.edgeSmooth > 0}
              onChange={(e) => updateSetting('edgeSmooth', e.target.checked ? 2.5 : 0)}
            />
            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Edge Smooth</span>
          </div>
          <div className="bg-orange-500/10 text-orange-400 text-[10px] font-bold px-1.5 py-0.5 rounded">
            {settings.edgeSmooth}
          </div>
        </section>

        {/* Primary Action */}
        <section className="pt-6">
          <button 
            onClick={onRemoveBackground}
            disabled={isProcessing}
            className="w-full py-4 text-[11px] font-black uppercase tracking-[0.15em] bg-purple-600 hover:bg-purple-500 text-white rounded-xl shadow-xl shadow-purple-600/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98]"
          >
            {isProcessing ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : <Eraser size={18} />}
            Remove Background
          </button>
        </section>
      </div>

      <div className="mt-auto p-4 border-t border-zinc-800">
        <button 
          onClick={onStartOver}
          className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
        >
          <RotateCcw size={16} />
          Start Over
        </button>
      </div>
    </div>
  );
}
