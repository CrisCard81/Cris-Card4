
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center py-8 bg-white dark:bg-gray-800 shadow-md">
      <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
        AI Scene Generator
      </h1>
      <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
        Turn your photos into magical works of art.
      </p>
    </header>
  );
};
