import React, { useState } from 'react';
import { Layers, ArrowRight, File as FileIcon, Trash2, Download, RefreshCw } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { mergePdfs } from '../services/pdfService';

const MergePdf: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFilesSelected = (newFiles: File[]) => {
    setFiles([...files, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleMerge = async () => {
    if (files.length < 2) return;
    setIsProcessing(true);
    try {
        await mergePdfs(files);
    } catch(e) {
        alert("Failed to merge PDFs");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Merge PDF Files</h1>
          <p className="text-gray-500">Combine multiple PDFs into one unified document.</p>
        </div>

        {files.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload 
              onFilesSelected={handleFilesSelected} 
              multiple={true}
              label="Drop PDF files here to merge"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {/* File List */}
            <div className="md:col-span-2 space-y-4">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-700">Selected Files ({files.length})</h3>
                        <button onClick={() => setFiles([])} className="text-sm text-red-600 hover:text-red-700 font-medium">Clear All</button>
                    </div>
                    <ul className="divide-y divide-gray-100">
                        {files.map((file, index) => (
                            <li key={index} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="bg-red-100 p-2 rounded-lg text-red-600">
                                        <FileIcon className="h-5 w-5" />
                                    </div>
                                    <div className="truncate">
                                        <p className="font-medium text-gray-900 truncate max-w-[200px]">{file.name}</p>
                                        <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                    </div>
                                </div>
                                <button onClick={() => removeFile(index)} className="text-gray-400 hover:text-red-500 transition-colors p-2">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </li>
                        ))}
                    </ul>
                     <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                         <label className="cursor-pointer text-brand-600 font-medium hover:text-brand-700 text-sm">
                            <input type="file" multiple accept="application/pdf" className="hidden" onChange={(e) => e.target.files && handleFilesSelected(Array.from(e.target.files))} />
                            + Add more files
                         </label>
                     </div>
                </div>
            </div>

            {/* Action Sidebar */}
            <div className="md:col-span-1">
                 <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 sticky top-24">
                    <div className="flex items-center justify-center mb-6">
                        <div className="bg-brand-50 p-4 rounded-full">
                            <Layers className="h-8 w-8 text-brand-600" />
                        </div>
                    </div>
                    <h3 className="text-center font-bold text-gray-900 text-lg mb-2">Ready to Merge!</h3>
                    <p className="text-center text-gray-500 text-sm mb-6">
                        {files.length} files selected. Order them correctly before merging.
                    </p>
                    
                    <button
                        onClick={handleMerge}
                        disabled={isProcessing}
                        className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                         {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                        Merge PDFs
                    </button>
                 </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MergePdf;
