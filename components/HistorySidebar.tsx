
import React from 'react';
import { HistoryItem } from '../types';
import { Image as ImageIcon, Clock, PlusCircle, Settings2, ExternalLink } from 'lucide-react';

interface HistorySidebarProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onNew: () => void;
  onSwitchProject: () => void;
  isOpen: boolean;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  history, 
  onSelect, 
  onNew, 
  onSwitchProject,
  isOpen 
}) => {
  return (
    <div className={`
      fixed inset-y-0 left-0 z-30 w-72 bg-surface border-r border-gray-800 transform transition-transform duration-300 ease-in-out flex flex-col
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      md:relative md:translate-x-0
    `}>
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <h2 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Generations
        </h2>
        <button 
          onClick={onNew}
          className="p-2 hover:bg-secondary rounded-lg text-gray-400 hover:text-white transition-colors"
          title="New Creation"
        >
          <PlusCircle size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {history.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No history yet.</p>
          </div>
        ) : (
          history.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="w-full text-left p-3 rounded-xl bg-secondary/30 hover:bg-secondary border border-transparent hover:border-gray-700 transition-all group"
            >
              <div className="flex gap-3">
                <div className="w-12 h-12 rounded-lg bg-black/50 overflow-hidden flex-shrink-0 border border-gray-800">
                  {item.generatedImage ? (
                    <img 
                      src={item.generatedImage} 
                      alt="Gen" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <ImageIcon size={16} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate group-hover:text-blue-300">
                    {item.prompt || "Untitled"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Clock size={10} />
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
      
      <div className="p-4 border-t border-gray-800 space-y-3 bg-background/50">
        <button 
          onClick={onSwitchProject}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gray-800/50 hover:bg-gray-800 text-gray-400 hover:text-blue-400 text-xs font-semibold transition-all border border-gray-700/50"
        >
          <Settings2 size={14} />
          Switch GCP Project
        </button>
        
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-gray-600 uppercase tracking-widest font-bold">
            Powered by Gemini 3 Pro
          </span>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[9px] text-gray-700 hover:text-gray-500 flex items-center gap-1 transition-colors"
          >
            Billing Docs <ExternalLink size={8} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default HistorySidebar;
