import React, { useState, useRef, useEffect } from 'react';
import { PenTool, Download, RefreshCw, File as FileIcon, X, Eraser } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { signPdf } from '../services/pdfService';

const SignPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleFileSelected = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  useEffect(() => {
    if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
        }
    }
  }, [file]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;
    
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
      const canvas = canvasRef.current;
      if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
  };

  const handleSign = async () => {
    if (!file || !canvasRef.current) return;
    setIsProcessing(true);
    try {
        const signatureImage = canvasRef.current.toDataURL('image/png');
        await signPdf(file, signatureImage);
    } catch(e) {
        alert("Failed to sign PDF");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Sign PDF</h1>
          <p className="text-gray-500">Draw your signature and place it on the PDF.</p>
        </div>

        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <FileUpload onFilesSelected={handleFileSelected} multiple={false} label="Drop PDF file here to sign" />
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
                     <label className="block text-sm font-medium text-gray-700">Draw Signature</label>
                     <div className="border-2 border-dashed border-gray-300 rounded-lg overflow-hidden bg-white touch-none">
                         <canvas 
                            ref={canvasRef} 
                            width={350} 
                            height={150}
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                            className="cursor-crosshair w-full"
                         />
                     </div>
                     <button onClick={clearSignature} className="text-xs text-red-500 flex items-center gap-1 hover:text-red-700">
                         <Eraser className="h-3 w-3" /> Clear Signature
                     </button>
                 </div>
             </div>

             <button
                onClick={handleSign}
                disabled={isProcessing}
                className="w-full max-w-md flex items-center justify-center gap-2 bg-brand-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70"
            >
                {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                Sign & Download PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SignPdf;
