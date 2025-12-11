import React, { useState } from 'react';
import { Presentation, Download, RefreshCw, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { pptToPdf } from '../services/officeService';

const PptToPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        await pptToPdf(file);
    } catch(e) {
        alert("Failed to convert PPT to PDF. Please ensure it is a valid .pptx file.");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">PowerPoint to PDF</h1>
          <p className="text-gray-500">Convert PowerPoint slides (.pptx) to PDF documents.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload 
              onFilesSelected={handleFileSelected} 
              multiple={false} 
              accept=".pptx"
              label="Drop PowerPoint (.pptx) file here" 
            />
          </div>
        ) : (
          <div className="flex flex-col items-center">
             <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 w-full max-w-md mb-8">
                 <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3">
                         <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                             <FileIcon className="h-6 w-6" />
                         </div>
                         <div className="truncate">
                            <span className="block font-medium text-gray-700 truncate max-w-[200px]">{file.name}</span>
                         </div>
                     </div>
                     <button onClick={() => setFile(null)} className="text-gray-400 hover:text-red-500">
                         <X className="h-5 w-5" />
                     </button>
                 </div>
                 <p className="text-xs text-center text-gray-400">Note: This extracts text from slides. Layouts/images may not be preserved.</p>
             </div>

             <button
                onClick={handleConvert}
                disabled={isProcessing}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                Convert to PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PptToPdf;
