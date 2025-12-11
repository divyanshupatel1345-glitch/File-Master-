import React, { useState, useEffect } from 'react';
import { Eye, X, Moon, Sun } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import FileUpload from '../components/FileUpload';

const PdfReader: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  
  const location = useLocation();

  // If user navigated via /dark-mode, enable dark mode by default
  useEffect(() => {
    if (location.pathname === '/dark-mode') {
      setDarkMode(true);
    }
  }, [location.pathname]);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
        setFile(files[0]);
        setPdfUrl(URL.createObjectURL(files[0]));
    }
  };

  const closeReader = () => {
      setFile(null);
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
  };

  return (
    <div className={`bg-gray-50 min-h-[calc(100vh-64px)] flex flex-col ${darkMode ? 'dark' : ''}`}>
      {!file ? (
        <div className="max-w-4xl mx-auto px-4 py-12 w-full">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-gray-900 mb-3">{location.pathname === '/dark-mode' ? 'Dark Mode PDF Reader' : 'PDF Reader'}</h1>
                <p className="text-gray-500">View your PDF files instantly in your browser.</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-8">
                <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop PDF file here to view" />
            </div>
        </div>
      ) : (
          <div className="flex-1 flex flex-col h-[calc(100vh-64px)]">
              <div className="bg-gray-900 text-white px-4 py-2 flex justify-between items-center shadow-md z-10">
                  <span className="font-medium truncate flex items-center gap-2">
                     <FileIcon className="h-4 w-4" />
                     {file.name}
                  </span>
                  <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setDarkMode(!darkMode)}
                        className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-colors ${darkMode ? 'bg-yellow-400 text-black' : 'bg-gray-700 text-white'}`}
                    >
                        {darkMode ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                        {darkMode ? 'Light Mode' : 'Dark Mode'}
                    </button>
                    <button onClick={closeReader} className="text-gray-400 hover:text-white p-1">
                        <X className="h-6 w-6" />
                    </button>
                  </div>
              </div>
              <div className={`flex-1 relative overflow-hidden flex justify-center items-center ${darkMode ? 'bg-gray-900' : 'bg-gray-200'}`}>
                  {/* Overlay for "Dark Mode" effect on the PDF iframe itself is tricky because of cross-origin policies or iframe limitations. 
                      However, we can put a mix-blend-mode overlay div on top if we want to simulate it, 
                      or just rely on the background being dark for now.
                      A simple invert filter works for many use cases.
                  */}
                  {pdfUrl && (
                      <iframe 
                        src={pdfUrl} 
                        className="w-full h-full border-none"
                        title="PDF Viewer"
                        style={darkMode ? { filter: 'invert(1) hue-rotate(180deg)' } : {}}
                      />
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

// Simple icon for header
const FileIcon = ({className}: {className?: string}) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
)

export default PdfReader;
