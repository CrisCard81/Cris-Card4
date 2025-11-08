
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { PromptInput } from './components/PromptInput';
import { GeneratedImageCard } from './components/GeneratedImageCard';
import { Spinner } from './components/Spinner';
import { generatePromptVariations, generateImageFromPrompt } from './services/geminiService';
import { GeneratedResult } from './types';
import { INITIAL_PROMPT } from './constants';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [mainPrompt, setMainPrompt] = useState<string>(INITIAL_PROMPT);
  const [generatedResults, setGeneratedResults] = useState<GeneratedResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    setError(null);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!uploadedImage) {
      setError('Please upload an image first.');
      return;
    }
    if (!mainPrompt.trim()) {
      setError('Please provide a descriptive prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedResults([]);

    try {
      setLoadingMessage('Generating creative prompt variations...');
      const variations = await generatePromptVariations(mainPrompt);
      
      setLoadingMessage('Creating magical scenes (this may take a moment)...');

      const imageGenerationPromises = variations.map(async (prompt, index) => {
        setLoadingMessage(`Generating scene ${index + 1} of ${variations.length}...`);
        const imageUrl = await generateImageFromPrompt(prompt, uploadedImage);
        return { prompt, imageUrl };
      });
      
      const results = await Promise.all(imageGenerationPromises);
      setGeneratedResults(results);

    } catch (err) {
      console.error(err);
      setError('An error occurred while generating the scenes. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [uploadedImage, mainPrompt]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 md:p-8 space-y-8">
          
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <ImageUploader onImageUpload={handleImageUpload} />
            <PromptInput value={mainPrompt} onChange={setMainPrompt} />
          </div>

          <div className="text-center">
            <button
              onClick={handleGenerateClick}
              disabled={isLoading || !uploadedImage}
              className="w-full md:w-auto px-8 py-4 bg-purple-600 text-white font-bold rounded-lg shadow-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto"
            >
              {isLoading ? <Spinner /> : 'Generate 4 Scene Variations'}
            </button>
          </div>

          {error && <div className="text-center text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-lg">{error}</div>}
        </div>

        {isLoading && (
          <div className="text-center mt-8">
            <div className="inline-block p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <Spinner />
            </div>
            <p className="mt-4 text-lg font-medium text-purple-600 dark:text-purple-400 animate-pulse">{loadingMessage}</p>
          </div>
        )}
        
        {generatedResults.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-700 dark:text-gray-300">Generated Scenes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {generatedResults.map((result, index) => (
                <GeneratedImageCard key={index} result={result} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
