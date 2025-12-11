import React, { useState } from 'react';
import { Scissors, Download, RefreshCw, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { splitPdf } from '../services/pdfService';

const SplitPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rangeFrom, setRangeFrom] = useState<string>('1');
  const [rangeTo, setRangeTo] = useState<string>('1');

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    const from = parseInt(rangeFrom);
    const to = parseInt(rangeTo);
    
    if (isNaN(from) || isNaN(to) || from < 1 || to < from) {
        alert("Please enter a valid page range.");
        return;
    }

    setIsProcessing(true);
    try {
        await splitPdf(file, from, to);
    } catch(e) {
        alert("Failed to split PDF");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Split PDF</h1>
          <p className="text-gray-500">Extract pages from your PDF file.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload 
              onFilesSelected={handleFileSelected} 
              multiple={false}
              label="Drop PDF file here to split"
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

                 <div className="space-y-4">
                     <label className="block text-sm font-medium text-gray-700">Extract Pages (Range)</label>
                     <div className="flex items-center gap-3">
                        <div className="flex-1">
                            <label className="block text-xs text-gray-500 mb-1">From</label>
                            <input 
                                type="number" 
                                min="1"
                                value={rangeFrom}
                                onChange={(e) => setRangeFrom(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2.5 text-center focus:ring-brand-500 focus:border-brand-500"
                            />
                        </div>
                        <span className="mt-5 text-gray-400">-</span>
                        <div className="flex-1">
                            <label className="block text-xs text-gray-500 mb-1">To</label>
                            <input 
                                type="number" 
                                min="1"
                                value={rangeTo}
                                onChange={(e) => setRangeTo(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2.5 text-center focus:ring-brand-500 focus:border-brand-500"
                            />
                        </div>
                     </div>
                     <p className="text-xs text-gray-400 text-center">Enter the page range you want to extract as a new PDF.</p>
                 </div>
             </div>

             <button
                onClick={handleSplit}
                disabled={isProcessing}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                Download Split PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SplitPdf;
