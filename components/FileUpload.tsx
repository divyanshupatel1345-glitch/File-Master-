import React, { useCallback, useRef, useState } from 'react';
import { UploadCloud, File as FileIcon, X } from 'lucide-react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  maxFiles?: number;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
  onFilesSelected, 
  accept = "application/pdf", 
  multiple = false,
  label = "Drop PDF files here",
  maxFiles = 10
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      if (!multiple && files.length > 1) {
        onFilesSelected([files[0]]);
      } else {
        onFilesSelected(files.slice(0, maxFiles));
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      onFilesSelected(files.slice(0, maxFiles));
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300 ease-in-out
        ${isDragging 
          ? 'border-brand-500 bg-brand-50 scale-[1.02] shadow-lg' 
          : 'border-gray-300 hover:border-brand-400 hover:bg-gray-50'
        }`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept={accept}
        multiple={multiple}
        onChange={handleFileInput}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`p-4 rounded-full ${isDragging ? 'bg-brand-100' : 'bg-gray-100'}`}>
          <UploadCloud className={`h-10 w-10 ${isDragging ? 'text-brand-600' : 'text-gray-400'}`} />
        </div>
        <div className="space-y-1">
          <p className="text-xl font-semibold text-gray-700">
            {label}
          </p>
          <p className="text-sm text-gray-500">
            or click to select files
          </p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
