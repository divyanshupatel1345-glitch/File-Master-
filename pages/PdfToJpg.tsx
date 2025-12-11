import React, { useState } from 'react';
import { Image, Download, RefreshCw, File as FileIcon, X } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { pdfToImages } from '../services/pdfService';

const PdfToJpg: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImages, setResultImages] = useState<string[]>([]);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setResultImages([]);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        const images = await pdfToImages(file);
        setResultImages(images);
    } catch(e) {
        console.error(e);
        alert("Failed to convert PDF to Images. Please try a simpler or smaller PDF.");
    } finally {
        setIsProcessing(false);
    }
  };

  const downloadImage = (dataUrl: string, index: number) => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${file?.name.replace('.pdf', '')}_page_${index + 1}.jpg`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
      }, 100);
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">PDF to JPG</h1>
          <p className="text-gray-500">Convert each page of your PDF into high-quality images.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 max-w-2xl mx-auto">
            <FileUpload 
              onFilesSelected={handleFileSelected} 
              multiple={false}
              label="Drop PDF file here to convert"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center">
             {resultImages.length === 0 ? (
                 <>
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 w-full max-w-md mb-8">
                        <div className="flex items-center justify-between">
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
                    </div>

                    <button
                        onClick={handleConvert}
                        disabled={isProcessing}
                        className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Image className="h-5 w-5" />}
                        Convert to Images
                    </button>
                 </>
             ) : (
                 <div className="w-full">
                     <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-800">Converted Pages ({resultImages.length})</h2>
                        <button onClick={() => { setFile(null); setResultImages([]); }} className="text-sm text-brand-600 font-medium hover:text-brand-800">Convert Another</button>
                     </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                         {resultImages.map((img, idx) => (
                             <div key={idx} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200 group relative">
                                 <img src={img} alt={`Page ${idx + 1}`} className="w-full h-auto" />
                                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                     <button 
                                        onClick={() => downloadImage(img, idx)}
                                        className="bg-white text-gray-900 py-2 px-4 rounded-full font-medium flex items-center gap-2 hover:bg-brand-50"
                                     >
                                         <Download className="h-4 w-4" />
                                         Download
                                     </button>
                                 </div>
                                 <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">Page {idx + 1}</div>
                             </div>
                         ))}
                     </div>
                 </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfToJpg;