import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Repeat, 
  Monitor, 
  X, 
  Scissors, 
  Maximize2,
  RotateCcw,
  ChevronDown,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { Frame, SpriteSheetSettings } from '../types';

interface MainPreviewProps {
  frames: Frame[];
  selectedIds: Set<string>;
  focusedFrameId: string | null;
  settings: SpriteSheetSettings;
  onSettingsChange: (settings: SpriteSheetSettings) => void;
  onClose: () => void;
}

export function MainPreview({ frames, selectedIds, focusedFrameId, settings, onSettingsChange, onClose }: MainPreviewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const timerRef = useRef<number | null>(null);

  const activeFrames = selectedIds.size > 0 
    ? frames.filter(f => selectedIds.has(f.id))
    : frames;

  const updateSetting = <K extends keyof SpriteSheetSettings>(key: K, value: SpriteSheetSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  // Pause animation when a frame is focused
  useEffect(() => {
    if (focusedFrameId) {
      setIsPlaying(false);
    }
  }, [focusedFrameId]);

  useEffect(() => {
    if (isPlaying && activeFrames.length > 0) {
      const currentFrame = activeFrames[currentIndex];
      const duration = (1000 / settings.fps) * (currentFrame?.durationMultiplier || 1);
      
      timerRef.current = window.setTimeout(() => {
        setCurrentIndex((prev) => (prev >= activeFrames.length - 1 ? 0 : prev + 1));
      }, duration);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, activeFrames.length, settings.fps, currentIndex, activeFrames]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedIds.size]);

  if (activeFrames.length === 0) {
    return (
      <div className="flex-1 bg-zinc-900 flex items-center justify-center">
        <div className="text-zinc-500 text-sm">No frames available</div>
      </div>
    );
  }

  const focusedFrame = frames.find(f => f.id === focusedFrameId);
  const currentFrame = focusedFrame || activeFrames[currentIndex];

  const handleTogglePlay = () => {
    if (!isPlaying) {
      // If we're starting playback, clear the focused frame so we see the animation
      (window as any).setFocusedFrameId?.(null);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-900 relative overflow-hidden">
      {/* Top Toolbar */}
      <div className="h-14 bg-zinc-950 border-b border-zinc-800 flex items-center px-4 gap-4 z-10">
        <div className="flex items-center gap-2 pr-4 border-r border-zinc-800">
          <button 
            onClick={onClose}
            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition-all"
          >
            <X size={14} /> Close Editor
          </button>
        </div>

        <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
          <button 
            onClick={() => updateSetting('previewMode', 'animation')}
            className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all flex items-center gap-2 ${settings.previewMode === 'animation' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <Repeat size={12} /> Animation
          </button>
        </div>


        <div className="flex items-center gap-2 ml-auto">
          <div className="flex items-center gap-2 bg-zinc-900 px-2 py-1 rounded border border-zinc-800 group/pad">
            <span className="text-[10px] text-zinc-500 font-bold uppercase cursor-help">Pad</span>
            <div className="absolute bottom-full mb-2 left-0 w-48 p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-[9px] text-zinc-400 leading-tight opacity-0 group-hover/pad:opacity-100 pointer-events-none transition-opacity z-50 shadow-2xl">
              Adds empty space around each frame in the final spritesheet to prevent "bleeding" in game engines.
            </div>
            <input 
              type="range" 
              className="w-16 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              value={settings.padding}
              onChange={(e) => updateSetting('padding', parseInt(e.target.value))}
            />
            <span className="text-[10px] text-zinc-300 font-mono">{settings.padding}</span>
          </div>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 relative flex items-center justify-center p-12 overflow-hidden">
        {/* Background Layer */}
        <div className="absolute inset-0 checkerboard opacity-10" />
        
        {/* Preview Container */}
        <div 
          className="relative shadow-2xl transition-all duration-300"
          style={{
            width: settings.frameSize.width * (settings.zoom / 100),
            height: settings.frameSize.height * (settings.zoom / 100),
            backgroundColor: settings.previewBgColor || 'transparent',
            transform: `translate(${settings.offset.x}px, ${settings.offset.y}px)`
          }}
        >
          {/* Bounding Box Overlay */}
          <div className="absolute inset-0 border border-dashed border-purple-500/50 pointer-events-none" />
          
          {currentFrame && (
            <img
              src={currentFrame.url}
              alt="Preview"
              className="absolute w-full h-full object-contain"
              style={{
                imageRendering: 'pixelated'
              }}
              referrerPolicy="no-referrer"
            />
          )}
        </div>

        {/* Floating Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-zinc-950/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-zinc-800 shadow-2xl">
          <button 
            onClick={handleTogglePlay}
            className="w-10 h-10 flex items-center justify-center bg-purple-600 text-white rounded-full hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/20"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>
          
          <div className="flex items-center gap-2">
            <input 
              type="number" 
              value={settings.fps}
              onChange={(e) => updateSetting('fps', parseInt(e.target.value))}
              className="w-12 bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">FPS</span>
          </div>

          <div className="h-6 w-px bg-zinc-800 mx-2" />

          <div className="flex items-center gap-2 bg-zinc-900 rounded-lg p-1 border border-zinc-800">
            <button 
              onClick={() => updateSetting('zoom', Math.max(10, settings.zoom - 10))}
              className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
              title="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>
            
            <input 
              type="range" 
              min="10"
              max="400"
              value={settings.zoom}
              onChange={(e) => updateSetting('zoom', parseInt(e.target.value))}
              className="w-24 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500 mx-1"
            />

            <button 
              onClick={() => updateSetting('zoom', Math.min(400, settings.zoom + 10))}
              className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
              title="Zoom In"
            >
              <ZoomIn size={14} />
            </button>

            <div className="flex items-center gap-0.5 ml-1 pl-2 border-l border-zinc-800">
              <input 
                type="number" 
                value={Math.round(settings.zoom)}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val)) {
                    updateSetting('zoom', Math.max(1, Math.min(1000, val)));
                  }
                }}
                className="w-10 bg-transparent border-none text-[10px] font-mono font-bold text-right text-zinc-300 focus:outline-none focus:ring-0 p-0"
              />
              <span className="text-[10px] font-bold text-zinc-500">%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
