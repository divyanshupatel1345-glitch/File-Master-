import React, { useState } from 'react';
import { Crop, Download, RefreshCw, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { cropPdf } from '../services/pdfService';

const CropPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [margin, setMargin] = useState(20);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  const handleCrop = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        await cropPdf(file, margin);
    } catch(e) {
        alert("Failed to crop PDF");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Crop PDF</h1>
          <p className="text-gray-500">Trim white margins from your PDF pages.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop PDF file here to crop" />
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

                 <div className="space-y-4">
                     <label className="block text-sm font-medium text-gray-700">Margin Crop Amount (pt)</label>
                     <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={margin}
                        onChange={(e) => setMargin(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
                     />
                     <div className="text-center font-bold text-gray-900">{margin}px</div>
                     <p className="text-xs text-gray-400 text-center">This amount will be removed from all 4 sides of every page.</p>
                 </div>
             </div>

             <button
                onClick={handleCrop}
                disabled={isProcessing}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                Download Cropped PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CropPdf;
