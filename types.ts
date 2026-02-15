export interface HistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  sourceImage?: string | null; // Base64 of uploaded image
  generatedImage?: string | null; // Base64 of result
  textResponse?: string | null; // Text part of response
}

export interface GenerationResult {
  generatedImage?: string;
  textResponse?: string;
}

export interface ApiError {
  message: string;
}

// Global declaration for the AI Studio key selection
declare global {
  // We augment the existing AIStudio interface to ensure these methods are typed
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  
  // Note: We rely on the existing global declaration of 'window.aistudio' which is of type 'AIStudio'.
  // Redeclaring it here would cause a conflict with non-matching modifiers or types.
}
