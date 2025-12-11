import React, { useState } from 'react';
import { Image, Download, RefreshCw, Trash2, File as FileIcon } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { imagesToPdf } from '../services/pdfService';

const JpgToPdf: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFilesSelected = (newFiles: File[]) => {
    setFiles([...files, ...newFiles]);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
        await imagesToPdf(files);
    } catch(e) {
        alert("Failed to convert images");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">JPG to PDF</h1>
          <p className="text-gray-500">Convert your images to a single PDF file instantly.</p>
        </div>

        {files.length === 0 ? (
           <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload 
              onFilesSelected={handleFilesSelected} 
              accept="image/jpeg, image/png"
              multiple={true}
              label="Drop JPG images here"
            />
          </div>
        ) : (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {/* File List */}
            <div className="md:col-span-2 space-y-4">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {files.map((file, index) => (
                            <div key={index} className="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                                <button 
                                    onClick={() => setFiles(files.filter((_, i) => i !== index))}
                                    className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-600 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate text-center">
                                    {index + 1}
                                </div>
                            </div>
                        ))}
                         <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-brand-400 transition-colors text-gray-500 hover:text-brand-600">
                            <input type="file" multiple accept="image/jpeg, image/png" className="hidden" onChange={(e) => e.target.files && handleFilesSelected(Array.from(e.target.files))} />
                            <span className="text-2xl font-light mb-1">+</span>
                            <span className="text-xs font-medium">Add Image</span>
                         </label>
                    </div>
                </div>
            </div>

             {/* Action Sidebar */}
            <div className="md:col-span-1">
                 <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 sticky top-24">
                     <div className="flex items-center justify-center mb-6">
                        <div className="bg-brand-50 p-4 rounded-full">
                            <Image className="h-8 w-8 text-brand-600" />
                        </div>
                    </div>
                    <h3 className="text-center font-bold text-gray-900 text-lg mb-2">Convert to PDF</h3>
                    <p className="text-center text-gray-500 text-sm mb-6">
                        {files.length} images ready to be converted into a PDF document.
                    </p>
                    
                    <button
                        onClick={handleConvert}
                        disabled={isProcessing}
                        className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                         {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                        Convert Now
                    </button>
                 </div>
            </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default JpgToPdf;
