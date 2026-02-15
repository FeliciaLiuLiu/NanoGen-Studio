import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Wand2, Image as ImageIcon, Sparkles, Send } from 'lucide-react';

interface MainWorkspaceProps {
  prompt: string;
  setPrompt: (val: string) => void;
  sourceImage: string | null;
  setSourceImage: (val: string | null) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  currentResultImage: string | null;
  currentTextResponse: string | null;
  error: string | null;
}

const MainWorkspace: React.FC<MainWorkspaceProps> = ({
  prompt,
  setPrompt,
  sourceImage,
  setSourceImage,
  isGenerating,
  onGenerate,
  currentResultImage,
  currentTextResponse,
  error
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setSourceImage(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const fetchImageFromUrl = async (url: string) => {
    try {
      // Basic cleanup for some URL types
      const cleanUrl = url.split('\n')[0]; 
      
      const response = await fetch(cleanUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('Fetch failed');
      
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) throw new Error('Not an image');
      
      const file = new File([blob], "dragged_image.png", { type: blob.type });
      handleFile(file);
    } catch (err) {
      console.warn("CORS or fetch error:", err);
      // Fallback message if CORS blocks the download
      alert("Cannot access this image directly due to website security (CORS).\n\nTip: Right-click the image, choose 'Copy Image', and then PASTE it here (Ctrl+V).");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    // 1. Try Local Files
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
      return;
    }

    // 2. Try URL (Drag from web)
    const url = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('URL');
    if (url) {
      fetchImageFromUrl(url);
      return;
    }

    // 3. Fallback: Parse HTML for img src (Some browsers wrap dragged images in HTML)
    const html = e.dataTransfer.getData('text/html');
    if (html) {
       const parser = new DOMParser();
       const doc = parser.parseFromString(html, 'text/html');
       const img = doc.querySelector('img');
       if (img && img.src) {
         fetchImageFromUrl(img.src);
       }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    // 1. Check for files in clipboard (Copy Image)
    if (e.clipboardData.files && e.clipboardData.files.length > 0) {
      e.preventDefault();
      handleFile(e.clipboardData.files[0]);
      return;
    }

    // 2. Check for items (sometimes needed for screenshots)
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            e.preventDefault();
            const blob = items[i].getAsFile();
            if (blob) handleFile(blob);
            break;
        }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [prompt]);

  return (
    <div 
        className="flex-1 flex flex-col h-full overflow-hidden bg-background relative"
        onPaste={handlePaste}
    >
      
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-8 pb-32">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-white tracking-tight flex items-center justify-center gap-3">
              <Sparkles className="text-blue-500 w-8 h-8" />
              NanoGen Studio
            </h1>
            <p className="text-gray-400">Gemini 3 Pro Image Generation & Editing</p>
          </div>

          {/* Main Visualizer Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[400px]">
            
            {/* Left: Input/Source */}
            <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Source Input</span>
                <div 
                    className={`
                        relative flex-1 rounded-2xl border-2 border-dashed transition-all duration-200
                        flex flex-col items-center justify-center min-h-[300px] overflow-hidden bg-secondary/20
                        ${dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-gray-700 hover:border-gray-600'}
                    `}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    {sourceImage ? (
                        <div className="relative w-full h-full group">
                            <img 
                                src={sourceImage} 
                                alt="Source" 
                                className="w-full h-full object-contain"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button 
                                    onClick={() => setSourceImage(null)}
                                    className="bg-red-500/20 hover:bg-red-500 text-red-200 p-2 rounded-full backdrop-blur-md transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center p-6 pointer-events-none">
                            <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4 text-gray-500">
                                <Upload size={32} />
                            </div>
                            <p className="text-gray-300 font-medium">Drag & drop source image</p>
                            <p className="text-sm text-gray-500 mt-2">
                                <span className="text-blue-400 cursor-pointer pointer-events-auto hover:underline" onClick={() => fileInputRef.current?.click()}>Browse</span>
                                <span className="mx-1">or</span>
                                <span className="text-gray-400">Paste (Ctrl+V)</span>
                            </p>
                            <p className="text-xs text-gray-600 mt-4 max-w-[200px] mx-auto">Use for editing or as a reference</p>
                        </div>
                    )}
                    <input 
                        ref={fileInputRef}
                        type="file" 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleChange}
                    />
                </div>
            </div>

            {/* Right: Output */}
            <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Result</span>
                <div className="relative flex-1 rounded-2xl bg-black border border-gray-800 min-h-[300px] flex items-center justify-center overflow-hidden">
                    {isGenerating ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-10">
                            <div className="relative">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Wand2 size={16} className="text-blue-500 animate-pulse" />
                                </div>
                            </div>
                            <p className="text-blue-400 mt-4 font-medium animate-pulse">Designing...</p>
                        </div>
                    ) : null}

                    {error ? (
                        <div className="p-6 text-center">
                            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3 text-red-500">
                                <X size={24} />
                            </div>
                            <p className="text-red-400 text-sm">{error}</p>
                        </div>
                    ) : currentResultImage ? (
                        <img 
                            src={currentResultImage} 
                            alt="Generated" 
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <div className="text-gray-700 flex flex-col items-center">
                            <ImageIcon size={48} className="mb-2 opacity-50" />
                            <p className="text-sm">Generation will appear here</p>
                        </div>
                    )}
                </div>
            </div>
          </div>
            
          {/* Text Response Area (if model returns text alongside image) */}
          {currentTextResponse && (
              <div className="bg-secondary/30 border border-gray-800 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-blue-400 mb-2 uppercase">Model Feedback</h3>
                  <p className="text-gray-300 text-sm leading-relaxed">{currentTextResponse}</p>
              </div>
          )}

        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-background/90 backdrop-blur-xl border-t border-gray-800 p-4 lg:p-6 z-20">
        <div className="max-w-4xl mx-auto flex gap-4 items-end">
            <div className="flex-1 relative">
                <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={sourceImage ? "Describe how to edit this image..." : "Describe the image you want to create..."}
                    className="w-full bg-secondary border border-gray-700 rounded-2xl px-5 py-4 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none min-h-[160px] max-h-[400px] shadow-lg text-lg custom-scrollbar"
                    rows={1}
                />
            </div>
            <button
                onClick={onGenerate}
                disabled={isGenerating || (!prompt.trim())}
                className={`
                    h-[80px] w-24 rounded-2xl flex flex-col items-center justify-center gap-1 font-semibold transition-all shadow-lg
                    ${isGenerating || !prompt.trim() 
                        ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                        : 'bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white transform hover:scale-105 active:scale-95'}
                `}
            >
                {isGenerating ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-white/30 border-t-white"></div>
                ) : (
                    <>
                        <Send size={24} />
                        <span className="text-xs">Run</span>
                    </>
                )}
            </button>
        </div>
      </div>

    </div>
  );
};

export default MainWorkspace;