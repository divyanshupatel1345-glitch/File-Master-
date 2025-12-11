import { LucideIcon } from 'lucide-react';

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  path: string;
  category: 'convert' | 'edit' | 'security' | 'optimize' | 'view';
  popular?: boolean;
}

export interface TextToPdfOptions {
  fontSize: number;
  fontFamily: 'helvetica' | 'times' | 'courier';
  alignment: 'left' | 'center' | 'justify' | 'right';
  lineSpacing: number;
  margin: number;
  pageSize: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  scriptMode?: 'standard' | 'universal'; // universal uses html rendering for Unicode support
}

export type FileStatus = 'idle' | 'processing' | 'success' | 'error';