import React, { useState } from 'react';
import { Minimize2, Download, RefreshCw, File as FileIcon, X, Settings, Gauge, CheckCircle2 } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { compressPdf } from '../services/pdfService';

const CompressPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Optimizer Options
  const [level, setLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const [flattenForms, setFlattenForms] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        await compressPdf(file, {
            compressionLevel: level,
            removeMetadata,
            flattenForms
        });
    } catch(e) {
        alert("Failed to optimize PDF");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">PDF Optimizer</h1>
          <p className="text-gray-500">Reduce file size and optimize your PDF for sharing.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 max-w-2xl mx-auto">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop PDF file here to optimize" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             {/* File Info Side */}
             <div className="lg:col-span-1 space-y-4">
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                     <div className="flex items-center justify-between mb-4">
                         <div className="flex items-center gap-3 overflow-hidden">
                             <div className="bg-red-100 p-2 rounded-lg text-red-600 flex-shrink-0">
                                 <FileIcon className="h-6 w-6" />
                             </div>
                             <div className="truncate">
                                <span className="block font-medium text-gray-700 truncate max-w-[200px]">{file.name}</span>
                                <span className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                             </div>
                         </div>
                         <button onClick={() => setFile(null)} className="text-gray-400 hover:text-red-500">
                             <X className="h-5 w-5" />
                         </button>
                     </div>
                 </div>
             </div>

             {/* Settings Side */}
             <div className="lg:col-span-2 space-y-6">
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                     <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
                        <Settings className="h-5 w-5 text-gray-500" />
                        <h2 className="font-bold text-gray-800">Optimization Settings</h2>
                     </div>

                     <div className="space-y-6">
                         {/* Compression Level */}
                         <div>
                             <label className="block text-sm font-medium text-gray-700 mb-3">Compression Level</label>
                             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                 {[
                                     { id: 'low', label: 'Low', desc: 'Best Quality, Text Retained' },
                                     { id: 'medium', label: 'Medium', desc: 'Good Quality, Smaller Size' },
                                     { id: 'high', label: 'High', desc: 'Max Compression, Low Quality' }
                                 ].map((opt) => (
                                     <button
                                        key={opt.id}
                                        onClick={() => setLevel(opt.id as any)}
                                        className={`relative p-4 rounded-xl border-2 text-left transition-all ${level === opt.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'}`}
                                     >
                                         <div className="font-bold text-gray-900 mb-1">{opt.label}</div>
                                         <div className="text-xs text-gray-500">{opt.desc}</div>
                                         {level === opt.id && (
                                             <div className="absolute top-2 right-2 text-brand-600">
                                                 <CheckCircle2 className="h-4 w-4" />
                                             </div>
                                         )}
                                     </button>
                                 ))}
                             </div>
                         </div>

                         {/* Toggles */}
                         <div className="space-y-3 pt-2">
                             <label className="flex items-center gap-3 cursor-pointer">
                                 <input 
                                    type="checkbox" 
                                    checked={removeMetadata} 
                                    onChange={(e) => setRemoveMetadata(e.target.checked)}
                                    className="h-5 w-5 text-brand-600 rounded border-gray-300 focus:ring-brand-500"
                                 />
                                 <div>
                                     <span className="text-gray-900 font-medium text-sm">Remove Metadata</span>
                                     <p className="text-gray-500 text-xs">Strips author, creator, and title info.</p>
                                 </div>
                             </label>
                             <label className="flex items-center gap-3 cursor-pointer">
                                 <input 
                                    type="checkbox" 
                                    checked={flattenForms} 
                                    onChange={(e) => setFlattenForms(e.target.checked)}
                                    className="h-5 w-5 text-brand-600 rounded border-gray-300 focus:ring-brand-500"
                                 />
                                 <div>
                                     <span className="text-gray-900 font-medium text-sm">Flatten Forms</span>
                                     <p className="text-gray-500 text-xs">Makes interactive forms uneditable.</p>
                                 </div>
                             </label>
                         </div>
                     </div>
                 </div>

                 <button
                    onClick={handleCompress}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isProcessing ? <RefreshCw className="h-6 w-6 animate-spin" /> : <Minimize2 className="h-6 w-6" />}
                    Optimize & Download
                </button>
                {level !== 'low' && (
                     <p className="text-center text-xs text-gray-400">
                         Note: Medium/High compression will rasterize text (convert to image).
                     </p>
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompressPdf;
