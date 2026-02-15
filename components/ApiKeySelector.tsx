import React, { useEffect, useState } from 'react';
import { checkApiKey, requestApiKey } from '../services/geminiService';
import { Key, Lock } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyKey = async () => {
      try {
        const hasKey = await checkApiKey();
        if (hasKey) {
          onKeySelected();
        }
      } catch (e) {
        console.error("Error checking API key status", e);
      } finally {
        setChecking(false);
      }
    };
    verifyKey();
  }, [onKeySelected]);

  const handleConnect = async () => {
    try {
      await requestApiKey();
      // Assume success if no error thrown, as per race condition mitigation rules
      onKeySelected();
    } catch (e) {
      console.error("Failed to select key", e);
      alert("Failed to select API key. Please try again.");
    }
  };

  if (checking) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-gray-700 rounded-2xl p-8 max-w-md w-full shadow-2xl text-center">
        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-primary" />
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-3">Access Required</h2>
        <p className="text-gray-400 mb-6">
          To use the advanced <strong>Gemini 3 Pro Image</strong> model, you need to connect a paid API key from your Google Cloud project.
        </p>

        <div className="space-y-4">
          <button
            onClick={handleConnect}
            className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <Key className="w-5 h-5" />
            Connect Google API Key
          </button>
          
          <div className="text-xs text-gray-500 mt-4">
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline hover:text-gray-300 transition-colors"
            >
              Learn more about billing & quotas
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySelector;
