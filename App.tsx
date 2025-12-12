import React, { useState, useEffect, useRef } from 'react';
import { Camera, Sparkles, Upload } from 'lucide-react';
import TreeScene from './components/TreeScene';
import { initVision, removeBackground } from './services/visionService';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [newMemoryUrl, setNewMemoryUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize MediaPipe on mount
  useEffect(() => {
    const loadAssets = async () => {
      try {
        await initVision();
        // Artificial delay for effect to show the loader
        setTimeout(() => setLoading(false), 2000);
      } catch (error) {
        console.error("Failed to load vision models", error);
        setLoading(false); // Proceed properly even if vision fails, though upload won't work perfectly
      }
    };
    loadAssets();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessing(true);
    try {
      // Process logic: Background Removal
      const processedImageUrl = await removeBackground(file);
      setNewMemoryUrl(processedImageUrl);
    } catch (err) {
      console.error("Error processing image:", err);
      alert("Could not process image. Please try again.");
    } finally {
      setProcessing(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const onMemoryAdded = () => {
    setNewMemoryUrl(null);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden text-[#fceea7]">
      
      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <TreeScene 
          newMemoryUrl={newMemoryUrl} 
          onMemoryAdded={onMemoryAdded} 
        />
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 pointer-events-none w-full h-full flex flex-col justify-between p-6 md:p-12">
        
        {/* Header */}
        <header className="w-full text-center mt-4">
          <h1 className="font-cinzel text-5xl md:text-7xl font-bold tracking-wider drop-shadow-[0_0_15px_rgba(212,175,55,0.6)]">
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-[#d4af37] to-[#8a6e1e]">
              Merry Christmas
            </span>
          </h1>
          <p className="mt-4 font-serif text-lg md:text-xl text-[#fceea7]/80 tracking-widest uppercase text-shadow-sm">
            Make a Wish & Hang a Memory
          </p>
        </header>

        {/* Action Area */}
        <div className="w-full flex justify-center mb-8">
          <div className="upload-wrapper pointer-events-auto">
            <input 
              type="file" 
              ref={fileInputRef}
              accept="image/*" 
              className="hidden" 
              onChange={handleFileUpload}
              disabled={processing}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={processing}
              className={`
                group relative flex items-center gap-3 px-8 py-4 
                border border-[#d4af37] bg-black/30 backdrop-blur-md 
                rounded-full transition-all duration-500 hover:bg-[#d4af37]/20 hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]
                ${processing ? 'opacity-50 cursor-wait' : 'cursor-pointer'}
              `}
            >
              {processing ? (
                <>
                  <div className="w-5 h-5 border-t-2 border-[#d4af37] rounded-full animate-spin" />
                  <span className="font-cinzel text-lg tracking-widest text-[#d4af37]">MAGIC HAPPENING...</span>
                </>
              ) : (
                <>
                  <Camera className="w-6 h-6 text-[#d4af37] group-hover:scale-110 transition-transform" />
                  <span className="font-cinzel text-lg tracking-widest text-[#d4af37] group-hover:text-white transition-colors">
                    ADD MEMORIES
                  </span>
                  <Sparkles className="w-5 h-5 text-[#fceea7] animate-pulse" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Initial Loader Screen */}
      {loading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-1000">
          <div className="w-16 h-16 border-t-2 border-[#d4af37] border-r-2 border-[#d4af37]/30 rounded-full animate-spin mb-6"></div>
          <h2 className="font-cinzel text-xl text-[#d4af37] tracking-[0.3em] animate-pulse">
            LOADING HOLIDAY MAGIC
          </h2>
        </div>
      )}
    </div>
  );
};

export default App;