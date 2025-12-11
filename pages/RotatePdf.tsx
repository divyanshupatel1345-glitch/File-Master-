import React, { useState } from 'react';
import { RotateCw, Download, RefreshCw, Undo, Redo, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { rotatePdf } from '../services/pdfService';

const RotatePdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rotation, setRotation] = useState(0);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setRotation(0);
    }
  };

  const handleRotate = (deg: number) => {
    setRotation((prev) => (prev + deg) % 360);
  };

  const handleDownload = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        // Normalize rotation for the service (90, 180, 270)
        // If it's negative, make it positive
        let finalRot = rotation % 360;
        if (finalRot < 0) finalRot += 360;
        
        await rotatePdf(file, finalRot);
    } catch(e) {
        alert("Failed to rotate PDF");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Rotate PDF</h1>
          <p className="text-gray-500">Rotate your PDF pages permanently.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload 
              onFilesSelected={handleFileSelected} 
              multiple={false}
              label="Drop PDF file here to rotate"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center">
             <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 w-full max-w-md mb-8">
                 <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                     <div className="flex items-center gap-3">
                         <div className="bg-red-100 p-2 rounded-lg text-red-600">
                             <FileIcon className="h-6 w-6" />
                         </div>
                         <span className="font-medium text-gray-700 truncate max-w-[200px]">{file.name}</span>
                     </div>
                     <button onClick={() => setFile(null)} className="text-gray-400 hover:text-red-500">
                         <X className="h-5 w-5" />
                     </button>
                 </div>

                 <div className="flex flex-col items-center justify-center space-y-6">
                     {/* Preview Placeholder */}
                     <div className="w-48 h-64 bg-gray-100 border-2 border-gray-200 border-dashed rounded-lg flex items-center justify-center transition-transform duration-300" 
                          style={{ transform: `rotate(${rotation}deg)` }}>
                         <div className="text-center p-4">
                             <span className="text-4xl font-black text-gray-300">PDF</span>
                             <p className="text-xs text-gray-400 mt-2">Preview Orientation</p>
                         </div>
                     </div>

                     <div className="flex gap-4">
                         <button 
                            onClick={() => handleRotate(-90)}
                            className="p-3 rounded-full bg-gray-100 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                            title="Rotate Left"
                         >
                             <Undo className="h-6 w-6" />
                         </button>
                         <button 
                            onClick={() => handleRotate(90)}
                            className="p-3 rounded-full bg-gray-100 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                            title="Rotate Right"
                         >
                             <Redo className="h-6 w-6" />
                         </button>
                     </div>
                 </div>
             </div>

             <button
                onClick={handleDownload}
                disabled={isProcessing}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                Download Rotated PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RotatePdf;
