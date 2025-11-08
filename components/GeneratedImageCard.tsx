
import React, { useState } from 'react';
import { GeneratedResult } from '../types';

interface GeneratedImageCardProps {
  result: GeneratedResult;
}

export const GeneratedImageCard: React.FC<GeneratedImageCardProps> = ({ result }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-transform transform hover:scale-105 duration-300">
      <div className="aspect-square bg-gray-200 dark:bg-gray-700 animate-pulse flex items-center justify-center">
        <img
          src={result.imageUrl}
          alt="Generated scene"
          className={`object-cover w-full h-full transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
        />
      </div>
      <div className="p-4">
        <p className="text-sm text-gray-600 dark:text-gray-400 italic">
          {result.prompt}
        </p>
      </div>
    </div>
  );
};
