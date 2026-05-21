import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-8 text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">File to PDF Converter</h1>
      <p className="text-lg text-gray-600">Convert your documents to high-quality PDF files instantly.</p>
    </header>
  );
};

export default Header;
