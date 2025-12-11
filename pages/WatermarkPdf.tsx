import React, { useState } from 'react';
import { Stamp, Download, RefreshCw, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { watermarkPdf } from '../services/pdfService';

const WatermarkPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  const handleWatermark = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        await watermarkPdf(file, text);
    } catch(e) {
        console.error(e);
        alert("Failed to watermark PDF. \n\nNote: If you are using special characters (like Hindi or Emoji), they are currently not supported in the Watermark tool due to font limitations. Please use English text.");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Watermark PDF</h1>
          <p className="text-gray-500">Stamp text over your PDF pages.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop PDF file here" />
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

                 <div className="space-y-2">
                     <label className="block text-sm font-medium text-gray-700">Watermark Text</label>
                     <input 
                        type="text" 
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-brand-500 focus:border-brand-500"
                        placeholder="e.g. DRAFT"
                     />
                 </div>
             </div>

             <button
                onClick={handleWatermark}
                disabled={isProcessing || !text}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                Add Watermark
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatermarkPdf;