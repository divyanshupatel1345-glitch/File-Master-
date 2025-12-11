import React, { useState } from 'react';
import { FileText, Download, RefreshCw, File as FileIcon, X, Copy } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { extractTextFromPdf } from '../services/pdfService';

const ExtractText: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) {
        setFile(files[0]);
        setText('');
    }
  };

  const handleExtract = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
        const extracted = await extractTextFromPdf(file);
        setText(extracted);
    } catch(e) {
        alert("Failed to extract text. File might be scanned or password protected.");
    } finally {
        setIsProcessing(false);
    }
  };

  const downloadText = () => {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${file?.name.replace('.pdf', '')}.txt`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }, 100);
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Extract Text from PDF</h1>
          <p className="text-gray-500">Convert PDF pages into editable text.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 max-w-2xl mx-auto">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop PDF file here to extract text" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex justify-between items-center max-w-4xl mx-auto w-full">
                 <div className="flex items-center gap-3">
                     <div className="bg-red-100 p-2 rounded-lg text-red-600">
                         <FileIcon className="h-6 w-6" />
                     </div>
                     <span className="font-medium text-gray-700 truncate max-w-[200px]">{file.name}</span>
                 </div>
                 <div className="flex gap-2">
                     {!text && (
                        <button onClick={handleExtract} disabled={isProcessing} className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                            {isProcessing ? 'Processing...' : 'Extract Text'}
                        </button>
                     )}
                     <button onClick={() => { setFile(null); setText(''); }} className="text-gray-400 hover:text-red-500 p-2">
                         <X className="h-5 w-5" />
                     </button>
                 </div>
             </div>

             {text && (
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-4xl mx-auto w-full">
                     <div className="flex justify-between items-center mb-4">
                         <h3 className="font-bold text-gray-800">Extracted Content</h3>
                         <div className="flex gap-2">
                             <button onClick={() => navigator.clipboard.writeText(text)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600">
                                 <Copy className="h-4 w-4" /> Copy
                             </button>
                             <button onClick={downloadText} className="flex items-center gap-1 text-sm text-brand-600 font-bold hover:text-brand-700">
                                 <Download className="h-4 w-4" /> Download .txt
                             </button>
                         </div>
                     </div>
                     <textarea 
                        className="w-full h-96 p-4 bg-gray-50 rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        value={text}
                        readOnly
                     />
                 </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExtractText;