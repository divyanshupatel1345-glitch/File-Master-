import React, { useState } from 'react';
import { Unlock, Download, RefreshCw, File as FileIcon, X, Eye, EyeOff } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { unlockPdf } from '../services/pdfService';

const UnlockPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  const handleUnlock = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        await unlockPdf(file, password);
    } catch(e) {
        alert("Failed to unlock PDF. Check if password is correct.");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Unlock PDF</h1>
          <p className="text-gray-500">Remove password security from your PDF.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop locked PDF file here" />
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
                     <label className="block text-sm font-medium text-gray-700">Current Password</label>
                     <div className="relative">
                        <input 
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter the password"
                            className="w-full border border-gray-300 rounded-lg p-3 pr-10 focus:ring-brand-500 focus:border-brand-500"
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                     </div>
                 </div>
             </div>

             <button
                onClick={handleUnlock}
                disabled={isProcessing || !password}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Unlock className="h-5 w-5" />}
                Unlock PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnlockPdf;
