import React, { useState } from 'react';
import { UploadCloud, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import FileUpload from './FileUpload';

interface SimulatedToolProps {
  title: string;
  description: string;
  accept?: string;
}

const SimulatedTool: React.FC<SimulatedToolProps> = ({ title, description, accept = "application/pdf" }) => {
  const [status, setStatus] = useState<'idle' | 'processing' | 'done'>('idle');

  const handleUpload = () => {
    setStatus('processing');
    setTimeout(() => {
      setStatus('done');
    }, 2000);
  };

  if (status === 'done') {
      return (
          <div className="max-w-xl mx-auto py-20 px-4 text-center">
              <div className="bg-green-100 p-4 rounded-full inline-flex mb-6">
                  <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Demo Completed</h2>
              <p className="text-gray-500 mb-8 text-lg">
                  This is a demo of the interface. The actual <strong>{title}</strong> transformation requires server-side processing which is not connected in this static version.
              </p>
              <Link to="/" className="inline-flex items-center gap-2 text-brand-600 font-bold hover:underline">
                  <ArrowLeft className="h-4 w-4" /> Back to Tools
              </Link>
          </div>
      )
  }

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{title}</h1>
          <p className="text-gray-500">{description}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8">
            {status === 'processing' ? (
                <div className="py-20 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 mx-auto mb-4"></div>
                    <p className="text-gray-500">Processing your file...</p>
                </div>
            ) : (
                <FileUpload 
                    onFilesSelected={handleUpload} 
                    multiple={false}
                    accept={accept}
                    label={`Drop file here for ${title}`}
                />
            )}
        </div>
      </div>
    </div>
  );
};

export default SimulatedTool;
