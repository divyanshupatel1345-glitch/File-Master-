import React, { useState } from 'react';
import { Code, Download, RefreshCw } from 'lucide-react';
import { convertHtmlToPdf } from '../services/pdfService';

const HtmlToPdf: React.FC = () => {
  const [html, setHtml] = useState('<h1>Hello World</h1>\n<p>This is a PDF generated from HTML.</p>');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConvert = async () => {
    if (!html.trim()) return;
    setIsProcessing(true);
    try {
        await convertHtmlToPdf(html);
    } catch(e) {
        alert("Failed to convert HTML");
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] pb-20">
      <div className="bg-white border-b border-gray-200 py-8 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center justify-center p-3 bg-brand-100 rounded-full mb-4">
                <Code className="h-8 w-8 text-brand-600" />
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">HTML to PDF</h1>
            <p className="text-gray-500 max-w-2xl mx-auto">
                Paste your HTML code below to convert it into a PDF document.
            </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">HTML Code</label>
            <textarea
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                className="w-full h-96 font-mono text-sm p-4 bg-slate-900 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="<html>...</html>"
            />
            
            <div className="mt-6 flex justify-end">
                <button
                    onClick={handleConvert}
                    disabled={isProcessing || !html.trim()}
                    className="flex items-center justify-center gap-2 bg-brand-600 text-white py-3 px-6 rounded-xl font-bold shadow-lg hover:bg-brand-700 transition-all disabled:opacity-70"
                >
                    {isProcessing ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                    Convert to PDF
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default HtmlToPdf;
