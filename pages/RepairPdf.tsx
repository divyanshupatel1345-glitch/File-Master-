import React, { useState } from 'react';
import { Wrench, Download, RefreshCw, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { compressPdf } from '../services/pdfService';

const RepairPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  const handleRepair = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        // We use compressPdf logic which re-saves the PDF document structure,
        // often fixing corrupt cross-reference tables.
        await compressPdf(file);
    } catch(e) {
        alert("Failed to repair PDF. The file might be too damaged.");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Repair PDF</h1>
          <p className="text-gray-500">Attempt to recover and repair corrupted PDF files.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop corrupted PDF file here" />
          </div>
        ) : (
          <div className="flex flex-col items-center">
             <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 w-full max-w-md mb-8">
                 <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3">
                         <div className="bg-red-100 p-2 rounded-lg text-red-600">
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
                 <div className="text-xs text-center text-gray-400">
                     We will attempt to reconstruct the PDF structure.
                 </div>
             </div>

             <button
                onClick={handleRepair}
                disabled={isProcessing}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Wrench className="h-5 w-5" />}
                Repair PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepairPdf;
