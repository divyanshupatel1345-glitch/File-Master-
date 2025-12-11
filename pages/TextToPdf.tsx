import React, { useState } from 'react';
import { Type, Download, Settings, RefreshCw, CheckCircle, AlertCircle, Globe } from 'lucide-react';
import { generatePdfFromText } from '../services/pdfService';
import { TextToPdfOptions } from '../types';

const TextToPdf: React.FC = () => {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const [options, setOptions] = useState<TextToPdfOptions>({
    fontSize: 12,
    fontFamily: 'helvetica',
    alignment: 'left',
    lineSpacing: 1.2,
    margin: 40,
    pageSize: 'a4',
    orientation: 'portrait',
    scriptMode: 'standard'
  });

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsProcessing(true);
    setStatus('idle');
    
    // Simulate slight delay for UX
    setTimeout(async () => {
      try {
        await generatePdfFromText(text, options);
        setStatus('success');
      } catch (err) {
        console.error(err);
        setStatus('error');
      } finally {
        setIsProcessing(false);
      }
    }, 800);
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="bg-white border-b border-gray-200 py-8 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center p-3 bg-brand-100 rounded-full mb-4">
                <Type className="h-8 w-8 text-brand-600" />
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Text to PDF Converter</h1>
            <p className="text-gray-500 max-w-2xl mx-auto">
                Convert your plain text into a professional PDF document. Supports English, Hindi, and other languages.
            </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Input Area */}
          <div className="flex-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste your text here (English, Hindi, etc.)..."
                className="w-full h-[600px] p-6 resize-none focus:outline-none rounded-lg text-gray-800"
                style={{
                  fontFamily: options.fontFamily === 'times' ? '"Times New Roman", serif' : options.fontFamily === 'courier' ? '"Courier New", monospace' : 'Helvetica, Arial, sans-serif',
                  fontSize: `${options.fontSize}px`,
                  textAlign: options.alignment,
                  lineHeight: options.lineSpacing
                }}
              />
              <div className="absolute bottom-4 right-4 text-xs text-gray-400 bg-white/80 px-2 py-1 rounded pointer-events-none">
                  {text.length} characters
              </div>
            </div>
          </div>

          {/* Sidebar Controls */}
          <div className="w-full lg:w-80 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-6 text-gray-900 font-bold border-b pb-4">
                <Settings className="h-5 w-5" />
                <h2>Settings</h2>
              </div>

              <div className="space-y-6">
                
                {/* Language Mode */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <label className="flex items-start gap-3 cursor-pointer">
                        <div className={`mt-0.5 p-1 rounded ${options.scriptMode === 'universal' ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                            <Globe className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                             <span className="block text-sm font-bold text-gray-900">Multi-language Support</span>
                             <p className="text-xs text-gray-600 mb-2">Enable for Hindi, Arabic, Emoji, etc.</p>
                             <div className="flex gap-2">
                                <button 
                                    onClick={() => setOptions({...options, scriptMode: 'standard'})}
                                    className={`px-3 py-1.5 text-xs rounded-md border ${options.scriptMode === 'standard' ? 'bg-white border-gray-300 shadow-sm font-semibold' : 'border-transparent hover:bg-blue-100'}`}
                                >
                                    Standard
                                </button>
                                <button 
                                    onClick={() => setOptions({...options, scriptMode: 'universal'})}
                                    className={`px-3 py-1.5 text-xs rounded-md border ${options.scriptMode === 'universal' ? 'bg-white border-brand-300 text-brand-700 shadow-sm font-semibold' : 'border-transparent hover:bg-blue-100'}`}
                                >
                                    Universal (Hindi)
                                </button>
                             </div>
                        </div>
                    </label>
                </div>

                {/* Font Family */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                  <select 
                    value={options.fontFamily}
                    onChange={(e) => setOptions({...options, fontFamily: e.target.value as any})}
                    className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-brand-500 focus:border-brand-500"
                  >
                    <option value="helvetica">Helvetica / Arial (Sans-serif)</option>
                    <option value="times">Times New Roman (Serif)</option>
                    <option value="courier">Courier (Monospace)</option>
                  </select>
                </div>

                {/* Font Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
                  <select 
                    value={options.fontSize}
                    onChange={(e) => setOptions({...options, fontSize: parseInt(e.target.value)})}
                    className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-brand-500 focus:border-brand-500"
                  >
                    <option value={10}>10px</option>
                    <option value={12}>12px</option>
                    <option value={14}>14px</option>
                    <option value={16}>16px</option>
                    <option value={18}>18px</option>
                    <option value={24}>24px</option>
                  </select>
                </div>

                {/* Alignment */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Alignment</label>
                  <div className="grid grid-cols-4 gap-2 bg-gray-100 p-1 rounded-lg">
                    {['left', 'center', 'right', 'justify'].map((align) => (
                      <button
                        key={align}
                        onClick={() => setOptions({...options, alignment: align as any})}
                        className={`p-2 rounded-md transition-all ${options.alignment === align ? 'bg-white shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                         <span className="capitalize text-xs font-medium">{align.charAt(0).toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Page Size */}
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Page Size</label>
                  <select 
                    value={options.pageSize}
                    onChange={(e) => setOptions({...options, pageSize: e.target.value as any})}
                    className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-brand-500 focus:border-brand-500"
                  >
                    <option value="a4">A4 (210 x 297 mm)</option>
                    <option value="letter">Letter (216 x 279 mm)</option>
                  </select>
                </div>

              </div>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <button
                  onClick={handleGenerate}
                  disabled={isProcessing || !text.trim()}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all
                    ${isProcessing || !text.trim() 
                      ? 'bg-gray-300 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 transform hover:-translate-y-0.5'
                    }`}
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Download className="h-5 w-5" />
                      Download PDF
                    </>
                  )}
                </button>
                
                {status === 'success' && (
                  <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg flex items-center justify-center gap-2 text-sm font-medium animate-fade-in">
                    <CheckCircle className="h-4 w-4" />
                    PDF Downloaded Successfully!
                  </div>
                )}
                 {status === 'error' && (
                  <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center justify-center gap-2 text-sm font-medium animate-fade-in">
                    <AlertCircle className="h-4 w-4" />
                    Error generating PDF.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextToPdf;