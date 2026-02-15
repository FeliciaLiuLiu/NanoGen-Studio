
import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import ApiKeySelector from './components/ApiKeySelector';
import HistorySidebar from './components/HistorySidebar';
import MainWorkspace from './components/MainWorkspace';
import { generateContentWithGemini, requestApiKey } from './services/geminiService';
import { HistoryItem } from './types';

const generateId = () => Math.random().toString(36).substring(2, 15);

const App: React.FC = () => {
  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentResultImage, setCurrentResultImage] = useState<string | null>(null);
  const [currentTextResponse, setCurrentTextResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setCurrentResultImage(null);
    setCurrentTextResponse(null);

    try {
      const result = await generateContentWithGemini(prompt, sourceImage);
      
      setCurrentResultImage(result.generatedImage || null);
      setCurrentTextResponse(result.textResponse || null);

      const newItem: HistoryItem = {
        id: generateId(),
        timestamp: Date.now(),
        prompt: prompt,
        sourceImage: sourceImage,
        generatedImage: result.generatedImage || null,
        textResponse: result.textResponse || null
      };

      setHistory(prev => [newItem, ...prev]);

    } catch (err: any) {
      // 按照规范：如果请求失败且包含特定错误信息，重置密钥选择状态
      if (err.message?.includes("Requested entity was not found")) {
        setApiKeySelected(false);
      }
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSwitchProject = async () => {
    try {
      await requestApiKey();
      setApiKeySelected(true);
      setError(null);
    } catch (e) {
      console.error("Failed to switch project", e);
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setPrompt(item.prompt);
    setSourceImage(item.sourceImage || null);
    setCurrentResultImage(item.generatedImage || null);
    setCurrentTextResponse(item.textResponse || null);
    setError(null);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const clearWorkspace = () => {
    setPrompt('');
    setSourceImage(null);
    setCurrentResultImage(null);
    setCurrentTextResponse(null);
    setError(null);
  };

  return (
    <div className="flex h-screen bg-background text-white font-sans overflow-hidden">
      {!apiKeySelected && (
        <ApiKeySelector onKeySelected={() => setApiKeySelected(true)} />
      )}

      <HistorySidebar 
        history={history}
        onSelect={loadHistoryItem}
        onNew={clearWorkspace}
        onSwitchProject={handleSwitchProject}
        isOpen={sidebarOpen}
      />

      <div className="flex-1 flex flex-col relative w-full">
        <header className="md:hidden flex items-center p-4 border-b border-gray-800 bg-background z-20">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-white p-1">
            <Menu size={24} />
          </button>
          <span className="ml-4 font-bold text-lg">NanoGen Studio</span>
        </header>

        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <MainWorkspace 
          prompt={prompt}
          setPrompt={setPrompt}
          sourceImage={sourceImage}
          setSourceImage={setSourceImage}
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
          currentResultImage={currentResultImage}
          currentTextResponse={currentTextResponse}
          error={error}
        />
      </div>
    </div>
  );
};

export default App;
