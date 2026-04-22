import React, { useState, useRef } from 'react';
import { Upload, Video, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoUploadProps {
  onVideoSelect: (file: File) => void;
}

export function VideoUpload({ onVideoSelect }: VideoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      onVideoSelect(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onVideoSelect(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`
        relative group cursor-pointer
        w-full max-w-2xl aspect-video rounded-2xl border-2 border-dashed
        flex flex-col items-center justify-center gap-4 transition-all duration-300
        ${isDragging 
          ? 'border-blue-500 bg-blue-500/10 scale-[1.02]' 
          : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900'
        }
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="video/mp4,video/webm"
        className="hidden"
      />
      
      <div className={`
        p-4 rounded-full transition-colors duration-300
        ${isDragging ? 'bg-blue-500 text-white' : 'bg-zinc-800 text-zinc-400 group-hover:text-zinc-200'}
      `}>
        <Upload size={32} />
      </div>
      
      <div className="text-center">
        <p className="text-lg font-medium text-zinc-200">
          {isDragging ? 'Drop video here' : 'Click or drag video to upload'}
        </p>
        <p className="text-sm text-zinc-500 mt-1">
          MP4 or WebM supported
        </p>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-6 text-xs text-zinc-600">
        <div className="flex items-center gap-1.5">
          <Video size={14} />
          <span>Browser-only processing</span>
        </div>
      </div>
    </div>
  );
}
