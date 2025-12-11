import {
  FileText, Image, Layers, Scissors, Minimize2, RotateCw, Crop, Edit3, PenTool, 
  Stamp, Hash, Lock, Unlock, Wrench, FileSearch, Eye, FileOutput, FileInput, 
  Presentation, Table, Code, Moon, Type
} from 'lucide-react';
import { Tool } from './types';

export const TOOLS: Tool[] = [
  { id: 'pdf-to-jpg', name: 'PDF to JPG', description: 'Convert PDF pages to high-quality images', icon: Image, path: '/pdf-to-jpg', category: 'convert' },
  { id: 'jpg-to-pdf', name: 'JPG to PDF', description: 'Convert images to PDF in seconds', icon: Image, path: '/jpg-to-pdf', category: 'convert', popular: true },
  { id: 'merge-pdf', name: 'Merge PDF', description: 'Combine multiple PDFs into one file', icon: Layers, path: '/merge-pdf', category: 'edit', popular: true },
  { id: 'split-pdf', name: 'Split PDF', description: 'Extract pages from your PDF', icon: Scissors, path: '/split-pdf', category: 'edit' },
  { id: 'compress-pdf', name: 'Compress PDF', description: 'Reduce file size while optimizing quality', icon: Minimize2, path: '/compress-pdf', category: 'optimize', popular: true },
  { id: 'text-to-pdf', name: 'Text to PDF', description: 'Create PDF from plain text', icon: Type, path: '/text-to-pdf', category: 'convert', popular: true },
  { id: 'rotate-pdf', name: 'Rotate PDF', description: 'Rotate PDF pages easily', icon: RotateCw, path: '/rotate-pdf', category: 'edit' },
  { id: 'crop-pdf', name: 'Crop PDF', description: 'Crop PDF margins', icon: Crop, path: '/crop-pdf', category: 'edit' },
  { id: 'edit-pdf', name: 'Edit PDF', description: 'Add text, shapes, and comments', icon: Edit3, path: '/edit-pdf', category: 'edit' },
  { id: 'sign-pdf', name: 'Sign PDF', description: 'Sign yourself or request electronic signatures', icon: PenTool, path: '/sign-pdf', category: 'security' },
  { id: 'watermark', name: 'Watermark', description: 'Stamp an image or text over your PDF', icon: Stamp, path: '/watermark', category: 'edit' },
  { id: 'page-numbers', name: 'Page Numbers', description: 'Add page numbers into PDF', icon: Hash, path: '/page-numbers', category: 'edit' },
  { id: 'unlock-pdf', name: 'Unlock PDF', description: 'Remove password protection', icon: Unlock, path: '/unlock-pdf', category: 'security' },
  { id: 'protect-pdf', name: 'Protect PDF', description: 'Encrypt PDF with a password', icon: Lock, path: '/protect-pdf', category: 'security' },
  { id: 'repair-pdf', name: 'Repair PDF', description: 'Recover data from corrupted PDFs', icon: Wrench, path: '/repair-pdf', category: 'optimize' },
  { id: 'text-extract', name: 'Extract Text', description: 'Extract all text from a PDF', icon: FileText, path: '/text-extract', category: 'convert' },
  { id: 'image-extract', name: 'Extract Images', description: 'Extract all images from a PDF', icon: Image, path: '/image-extract', category: 'convert' },
  { id: 'pdf-reader', name: 'PDF Reader', description: 'View and read PDF files online', icon: Eye, path: '/pdf-reader', category: 'view' },
  { id: 'pdf-to-word', name: 'PDF to Word', description: 'Convert your PDF to editable Word', icon: FileOutput, path: '/pdf-to-word', category: 'convert' },
  { id: 'word-to-pdf', name: 'Word to PDF', description: 'Convert Word docs to PDF', icon: FileInput, path: '/word-to-pdf', category: 'convert' },
  { id: 'pdf-to-ppt', name: 'PDF to PowerPoint', description: 'Convert PDF to Powerpoint slides', icon: Presentation, path: '/pdf-to-ppt', category: 'convert' },
  { id: 'ppt-to-pdf', name: 'PowerPoint to PDF', description: 'Convert PPTX to PDF', icon: Presentation, path: '/ppt-to-pdf', category: 'convert' },
  { id: 'pdf-to-excel', name: 'PDF to Excel', description: 'Convert PDF tables to Excel spreadsheets', icon: Table, path: '/pdf-to-excel', category: 'convert' },
  { id: 'excel-to-pdf', name: 'Excel to PDF', description: 'Convert Excel spreadsheets to PDF', icon: Table, path: '/excel-to-pdf', category: 'convert' },
  { id: 'html-to-pdf', name: 'HTML to PDF', description: 'Convert web pages to PDF', icon: Code, path: '/html-to-pdf', category: 'convert' },
  { id: 'dark-mode', name: 'Dark Mode PDF', description: 'Invert colors for comfortable reading', icon: Moon, path: '/dark-mode', category: 'view' },
];
