import React, { useState, useRef, useEffect } from 'react';
import { Edit3, Download, RefreshCw, Type, Square, PenTool, Trash2, Undo, Redo, Eraser, Info, MousePointer2, Pencil, Check, X, Move } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import { EditAction, saveEditedPdf } from '../services/pdfService';
import * as pdfjsLib from 'pdfjs-dist';

type Tool = 'select' | 'text' | 'rect' | 'draw' | 'eraser' | 'edit-text';

interface TextItem {
  str: string;
  x: number;
  y: number; // Baseline y
  width: number;
  height: number;
  dir: string;
  originalTransform: number[];
  fontFamily: string; // extracted font family
  fontSize: number; // extracted font size
}

const EditPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [color, setColor] = useState('#000000');
  const [showHelp, setShowHelp] = useState(true);
  
  // Canvas State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // History State for Undo/Redo
  const [actions, setActions] = useState<EditAction[]>([]);
  const [history, setHistory] = useState<EditAction[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [currentPath, setCurrentPath] = useState<{x: number, y: number}[]>([]);
  const [startPos, setStartPos] = useState<{x: number, y: number} | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Selection State
  const [selectedActionIndex, setSelectedActionIndex] = useState<number | null>(null);
  const [isDraggingAction, setIsDraggingAction] = useState(false);
  // Replaced simple offset with start pos + original state for robust delta calculation
  const [dragStart, setDragStart] = useState<{x: number, y: number} | null>(null);
  const [dragOriginalAction, setDragOriginalAction] = useState<EditAction | null>(null);
  const [hasDragged, setHasDragged] = useState(false);
  const [cursorStyle, setCursorStyle] = useState('default');

  // Text Editing State
  const [textItems, setTextItems] = useState<TextItem[]>([]);
  const [hoveredTextIndex, setHoveredTextIndex] = useState<number | null>(null);
  const [editingTextIndex, setEditingTextIndex] = useState<number | null>(null);
  const [editTextValue, setEditTextValue] = useState('');

  // Add Text State
  const [addingTextPos, setAddingTextPos] = useState<{x: number, y: number} | null>(null);
  const [addingTextValue, setAddingTextValue] = useState('');

  useEffect(() => {
    if (file) {
      loadPdfPage();
      const initialActions: EditAction[] = [];
      setActions(initialActions);
      setHistory([initialActions]);
      setHistoryIndex(0);
      setSelectedActionIndex(null);
      setTextItems([]);
      setEditingTextIndex(null);
      setAddingTextPos(null);
      setActiveTool('edit-text'); 
    }
  }, [file]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            handleUndo();
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) {
            e.preventDefault();
            handleRedo();
        }
        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedActionIndex !== null && editingTextIndex === null && !addingTextPos) {
            deleteSelected();
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history, selectedActionIndex, editingTextIndex, addingTextPos]);

  const addToHistory = (newActions: EditAction[]) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newActions);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setActions(newActions);
  };

  const handleUndo = () => {
      if (historyIndex > 0) {
          const newIndex = historyIndex - 1;
          setHistoryIndex(newIndex);
          setActions(history[newIndex]);
          setSelectedActionIndex(null);
      }
  };

  const handleRedo = () => {
      if (historyIndex < history.length - 1) {
          const newIndex = historyIndex + 1;
          setHistoryIndex(newIndex);
          setActions(history[newIndex]);
          setSelectedActionIndex(null);
      }
  };

  const loadPdfPage = async () => {
    if (!file) return;
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      const page = await pdf.getPage(1); // Default to page 1 for now
      renderPdfToBg(page);
    } catch (error) {
      console.error("Error loading PDF", error);
    }
  };

  const renderPdfToBg = async (page: any) => {
    if (!bgCanvasRef.current || !containerRef.current) return;
    
    // Determine scale based on container width
    const containerWidth = Math.min(containerRef.current.clientWidth - 48, 800);
    const viewport = page.getViewport({ scale: 1 });
    const desiredScale = containerWidth / viewport.width;

    const scaledViewport = page.getViewport({ scale: desiredScale });
    
    // Set dims for both canvases
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = canvasRef.current;
    
    if (fgCanvas) {
      bgCanvas.width = scaledViewport.width;
      bgCanvas.height = scaledViewport.height;
      fgCanvas.width = scaledViewport.width;
      fgCanvas.height = scaledViewport.height;
    }

    const context = bgCanvas.getContext('2d');
    if (context) {
      await page.render({ canvasContext: context, viewport: scaledViewport }).promise;
    }

    // Extract Text Items
    try {
        const textContent = await page.getTextContent();
        const styles = textContent.styles;

        const items: TextItem[] = textContent.items.map((item: any) => {
            const tx = item.transform; 
            const [vx, vy] = scaledViewport.convertToViewportPoint(tx[4], tx[5]);
            const width = item.width * desiredScale; 
            const height = Math.abs(tx[3]) * desiredScale;
            const style = styles[item.fontName];
            const fontFamily = style ? style.fontFamily : 'sans-serif';

            return {
                str: item.str,
                x: vx,
                y: vy, // Canvas baseline y
                width: width,
                height: height,
                dir: item.dir,
                originalTransform: tx,
                fontFamily: fontFamily,
                fontSize: height
            };
        });
        setTextItems(items);
    } catch (e) {
        console.error("Failed to extract text content", e);
    }
  };

  // Helper for line hit detection
  const distanceToSegment = (p: {x:number, y:number}, v: {x:number, y:number}, w: {x:number, y:number}) => {
      const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
      if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
      let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
      t = Math.max(0, Math.min(1, t));
      return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  };

  // Helper to check if a point hits an action
  const isHit = (action: EditAction, x: number, y: number, ctx: CanvasRenderingContext2D) => {
      if (action.type === 'rect' && action.x !== undefined && action.y !== undefined && action.width && action.height) {
          // Add a small buffer for easier selection of thin lines
          const buffer = 5;
          return x >= action.x - buffer && x <= action.x + action.width + buffer && y >= action.y - buffer && y <= action.y + action.height + buffer;
      }
      if (action.type === 'text' && action.x !== undefined && action.y !== undefined && action.text) {
          ctx.font = `${action.size || 16}px ${action.fontFamily || 'Helvetica'}`;
          const metrics = ctx.measureText(action.text);
          const height = action.size || 16;
          // Hit box around text: y is baseline
          return x >= action.x && x <= action.x + metrics.width && y >= action.y - height && y <= action.y + (height * 0.3);
      }
      if (action.type === 'draw' && action.points) {
          // Check if point is close to any segment of the drawing
          for (let i = 0; i < action.points.length - 1; i++) {
              if (distanceToSegment({x, y}, action.points[i], action.points[i+1]) < 10) {
                  return true;
              }
          }
      }
      return false; 
  };

  // Redraw actions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw existing PDF text highlights (for edit-text tool)
    if (activeTool === 'edit-text' && hoveredTextIndex !== null && textItems[hoveredTextIndex]) {
        const item = textItems[hoveredTextIndex];
        ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
        ctx.fillRect(item.x, item.y - item.height, item.width, item.height * 1.3);
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 1;
        ctx.strokeRect(item.x, item.y - item.height, item.width, item.height * 1.3);
    }

    actions.forEach((action, index) => {
      const isSelected = index === selectedActionIndex;
      const isEraser = action.isFilled && action.color === '#ffffff';
      
      if (isEraser) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = isSelected ? '#3b82f6' : '#ffffff';
      } else {
        ctx.fillStyle = action.color || '#000000';
        ctx.strokeStyle = isSelected ? '#3b82f6' : (action.color || '#000000');
      }
      ctx.lineWidth = isSelected ? 2 : 2;

      if (action.type === 'text' && action.text && action.x !== undefined && action.y !== undefined) {
        let fontStr = `${action.size || 16}px `;
        if (action.fontFamily) {
            if (action.fontFamily.toLowerCase().includes('times') || action.fontFamily.toLowerCase().includes('serif')) fontStr += 'serif';
            else if (action.fontFamily.toLowerCase().includes('courier') || action.fontFamily.toLowerCase().includes('mono')) fontStr += 'monospace';
            else fontStr += 'sans-serif';
        } else {
            fontStr += 'Helvetica, Arial, sans-serif';
        }
        ctx.font = fontStr;
        
        ctx.fillText(action.text, action.x, action.y);
        if (isSelected) {
            const width = ctx.measureText(action.text).width;
            ctx.strokeRect(action.x - 4, action.y - (action.size||16) - 2, width + 8, (action.size||16) * 1.4);
        }
      } else if (action.type === 'rect' && action.x !== undefined && action.y !== undefined && action.width && action.height) {
        if (action.isFilled) {
            ctx.fillRect(action.x, action.y, action.width, action.height);
            if (isSelected) {
                ctx.strokeStyle = '#3b82f6';
                ctx.strokeRect(action.x, action.y, action.width, action.height);
            }
        } else {
            ctx.strokeRect(action.x, action.y, action.width, action.height);
            if (isSelected) {
                ctx.strokeStyle = '#3b82f6';
                ctx.setLineDash([5, 5]);
                ctx.strokeRect(action.x - 4, action.y - 4, action.width + 8, action.height + 8);
                ctx.setLineDash([]);
            }
        }
      } else if (action.type === 'draw' && action.points) {
        ctx.beginPath();
        action.points.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
        
        // Highlight bounding box for selected drawing? Or just glow?
        // Let's draw a simple bounding box for feedback
        if (isSelected) {
            ctx.save();
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            // Find bounds
            const xs = action.points.map(p => p.x);
            const ys = action.points.map(p => p.y);
            const minX = Math.min(...xs);
            const maxX = Math.max(...xs);
            const minY = Math.min(...ys);
            const maxY = Math.max(...ys);
            ctx.strokeRect(minX - 5, minY - 5, (maxX - minX) + 10, (maxY - minY) + 10);
            ctx.restore();
        }
      }
    });
    
    // Draw current interaction
    if (activeTool === 'eraser') {
        ctx.strokeStyle = '#ffffff';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    } else {
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
    }
    
    if (activeTool === 'draw' && currentPath.length > 0) {
        ctx.beginPath();
        currentPath.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
    } else if ((activeTool === 'rect' || activeTool === 'eraser') && isDrawing && startPos && currentPath.length > 0) {
        const last = currentPath[currentPath.length - 1];
        const w = last.x - startPos.x;
        const h = last.y - startPos.y;
        
        if (activeTool === 'eraser') {
            ctx.fillRect(startPos.x, startPos.y, w, h);
            ctx.strokeRect(startPos.x, startPos.y, w, h);
        } else {
            ctx.strokeRect(startPos.x, startPos.y, w, h);
        }
    }

  }, [actions, currentPath, isDrawing, activeTool, color, selectedActionIndex, hoveredTextIndex, textItems]);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
     if (!canvasRef.current) return {x:0, y:0};
     const rect = canvasRef.current.getBoundingClientRect();
     const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
     const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
     return {
         x: clientX - rect.left,
         y: clientY - rect.top
     };
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
      // Prevent scrolling on touch for drawing tools
      if ('touches' in e && (activeTool === 'draw' || activeTool === 'rect')) {
          // Optional: e.preventDefault() if better touch handling needed
      }

      const pos = getPos(e);
      
      // Text Edit Click
      if (activeTool === 'edit-text' && hoveredTextIndex !== null) {
          setEditingTextIndex(hoveredTextIndex);
          setEditTextValue(textItems[hoveredTextIndex].str);
          return;
      }

      // Add New Text Click
      if (activeTool === 'text') {
          setAddingTextPos(pos);
          setAddingTextValue('');
          return;
      }

      // Selection Click
      if (activeTool === 'select') {
          const ctx = canvasRef.current?.getContext('2d');
          if (!ctx) return;
          
          let hitIndex = -1;
          for (let i = actions.length - 1; i >= 0; i--) {
              if (isHit(actions[i], pos.x, pos.y, ctx)) {
                  hitIndex = i;
                  break;
              }
          }
          
          if (hitIndex !== -1) {
              setSelectedActionIndex(hitIndex);
              setIsDraggingAction(true);
              setHasDragged(false);
              
              // Store drag start info
              setDragStart(pos);
              setDragOriginalAction(JSON.parse(JSON.stringify(actions[hitIndex]))); // Deep copy for undo/revert reference if needed or just base for delta
          } else {
              setSelectedActionIndex(null);
          }
          return;
      }

      // Drawing/Rect Tools
      if (activeTool === 'rect' || activeTool === 'eraser') {
          setIsDrawing(true);
          setStartPos(pos);
          setCurrentPath([pos]);
      } else if (activeTool === 'draw') {
          setIsDrawing(true);
          setCurrentPath([pos]);
      }
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
      const pos = getPos(e);

      // Handle hover for text editing
      if (activeTool === 'edit-text' && !isDrawing) {
          const hitIndex = textItems.findIndex(item => 
             pos.x >= item.x && 
             pos.x <= item.x + item.width &&
             pos.y >= item.y - item.height && 
             pos.y <= item.y + (item.height * 0.4) 
          );
          setHoveredTextIndex(hitIndex !== -1 ? hitIndex : null);
          setCursorStyle(hitIndex !== -1 ? 'pointer' : 'default');
      } 
      // Handle hover for Selection tool
      else if (activeTool === 'select' && !isDraggingAction) {
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) {
              let hit = false;
              for (let i = actions.length - 1; i >= 0; i--) {
                  if (isHit(actions[i], pos.x, pos.y, ctx)) {
                      hit = true;
                      break;
                  }
              }
              setCursorStyle(hit ? 'move' : 'default');
          }
      }
      else {
          setHoveredTextIndex(null);
          setCursorStyle('default');
      }

      // Handle Dragging in Select Mode
      if (activeTool === 'select' && isDraggingAction && selectedActionIndex !== null && dragStart && dragOriginalAction) {
          setHasDragged(true);
          const dx = pos.x - dragStart.x;
          const dy = pos.y - dragStart.y;

          setActions(prev => {
              const newActions = [...prev];
              // Update based on original state + delta
              const newAction = JSON.parse(JSON.stringify(dragOriginalAction)); // Start from original
              
              if ((newAction.type === 'text' || newAction.type === 'rect') && newAction.x !== undefined && newAction.y !== undefined) {
                  newAction.x += dx;
                  newAction.y += dy;
              } else if (newAction.type === 'draw' && newAction.points) {
                  newAction.points = newAction.points.map((p: {x:number, y:number}) => ({
                      x: p.x + dx,
                      y: p.y + dy
                  }));
              }
              
              newActions[selectedActionIndex] = newAction;
              return newActions;
          });
          return;
      }

      if (!isDrawing) return;
      
      if (activeTool === 'draw') {
          setCurrentPath(prev => [...prev, pos]);
      } else if (activeTool === 'rect' || activeTool === 'eraser') {
          setCurrentPath([pos]); 
      }
  };

  const handleMouseUp = () => {
      if (activeTool === 'select') {
          if (isDraggingAction && hasDragged) {
              addToHistory(actions);
          }
          setIsDraggingAction(false);
          setDragStart(null);
          setDragOriginalAction(null);
          return;
      }

      if (!isDrawing) return;
      
      if (activeTool === 'draw') {
          if (currentPath.length > 0) {
              addToHistory([...actions, { type: 'draw', points: currentPath, color }]);
          }
      } else if ((activeTool === 'rect' || activeTool === 'eraser') && startPos && currentPath.length > 0) {
          const end = currentPath[0]; 
          const w = end.x - startPos.x;
          const h = end.y - startPos.y;
          
          if (Math.abs(w) > 5 && Math.abs(h) > 5) {
              const isEraser = activeTool === 'eraser';
              // Normalize rect to always have positive width/height
              const finalX = w < 0 ? startPos.x + w : startPos.x;
              const finalY = h < 0 ? startPos.y + h : startPos.y;
              const finalW = Math.abs(w);
              const finalH = Math.abs(h);

              addToHistory([...actions, { 
                  type: 'rect', 
                  x: finalX, 
                  y: finalY, 
                  width: finalW, 
                  height: finalH, 
                  color: isEraser ? '#ffffff' : color,
                  isFilled: isEraser 
              }]);
          }
      }
      
      setIsDrawing(false);
      setStartPos(null);
      setCurrentPath([]);
  };

  const confirmTextEdit = () => {
      if (editingTextIndex === null) return;
      
      const item = textItems[editingTextIndex];
      // Eraser rect must cover the text fully, including ascenders and descenders
      const eraserAction: EditAction = {
          type: 'rect',
          x: item.x - 2,
          y: item.y - item.height, // Start at top
          width: item.width + 4,
          height: item.height * 1.4, // Add 40% height to cover descenders
          color: '#ffffff',
          isFilled: true
      };
      
      const textAction: EditAction = {
          type: 'text',
          x: item.x,
          y: item.y, // Keep baseline
          text: editTextValue,
          color: color,
          size: item.fontSize,
          fontFamily: item.fontFamily
      };

      // Push eraser first, then text so text appears on top
      addToHistory([...actions, eraserAction, textAction]);
      setEditingTextIndex(null);
      setHoveredTextIndex(null);
  };

  const confirmAddText = () => {
      if (addingTextPos && addingTextValue.trim()) {
          const fontSize = 16;
          const textAction: EditAction = {
              type: 'text',
              x: addingTextPos.x,
              y: addingTextPos.y + (fontSize * 0.8), 
              text: addingTextValue,
              color: color,
              size: fontSize,
              fontFamily: 'Helvetica, Arial, sans-serif'
          };
          addToHistory([...actions, textAction]);
      }
      setAddingTextPos(null);
      setAddingTextValue('');
      // Switch to Select tool after adding text for easier adjustment
      setActiveTool('select');
  };

  const cancelTextEdit = () => {
      setEditingTextIndex(null);
  };

  const cancelAddText = () => {
      setAddingTextPos(null);
      setAddingTextValue('');
  };

  const handleSave = async () => {
      if (!file || !bgCanvasRef.current) return;
      setIsProcessing(true);
      try {
          // Pass current canvas dimensions to service to calculate scale correctly
          await saveEditedPdf(file, actions, 0, bgCanvasRef.current.width, bgCanvasRef.current.height);
      } catch (e) {
          alert("Failed to save PDF");
      } finally {
          setIsProcessing(false);
      }
  };

  const deleteSelected = () => {
      if (selectedActionIndex !== null) {
          const newActions = actions.filter((_, i) => i !== selectedActionIndex);
          addToHistory(newActions);
          setSelectedActionIndex(null);
      }
  };

  const getToolCursor = () => {
      switch(activeTool) {
          case 'select': return cursorStyle;
          case 'draw': 
          case 'edit-text':
          case 'text':
          case 'rect':
          case 'eraser':
              return 'crosshair';
          default: return 'default';
      }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] pb-12" ref={containerRef}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 py-6 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
                <div className="bg-brand-100 p-2 rounded-lg text-brand-600">
                    <Edit3 className="h-6 w-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Edit PDF</h1>
                    {file && <p className="text-sm text-gray-500">{file.name}</p>}
                </div>
            </div>
            
            {file && (
                <div className="flex gap-3">
                    <button 
                        onClick={handleUndo} 
                        disabled={historyIndex === 0}
                        className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent" 
                        title="Undo (Ctrl+Z)"
                    >
                        <Undo className="h-5 w-5" />
                    </button>
                    <button 
                        onClick={handleRedo} 
                        disabled={historyIndex === history.length - 1}
                        className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent" 
                        title="Redo (Ctrl+Y)"
                    >
                        <Redo className="h-5 w-5" />
                    </button>
                    {selectedActionIndex !== null && (
                        <button onClick={deleteSelected} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg" title="Delete Selected Item (Del)">
                            <Trash2 className="h-5 w-5" />
                        </button>
                    )}
                    <button 
                        onClick={handleSave}
                        disabled={isProcessing}
                        className="flex items-center gap-2 bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700 transition-colors shadow-md disabled:opacity-70"
                    >
                        {isProcessing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        Download
                    </button>
                </div>
            )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!file ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 max-w-2xl mx-auto mt-8">
            <FileUpload onFilesSelected={(files) => files.length && setFile(files[0])} multiple={false} label="Drop PDF to Edit" />
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
             
             {/* Toolbar Side */}
             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex lg:flex-col gap-4 sticky top-32 z-10 overflow-x-auto lg:overflow-visible w-full lg:w-auto justify-center">
                 
                 <div className="mb-2 hidden lg:block">
                    <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Tools</p>
                 </div>
                 
                 <button 
                    onClick={() => setActiveTool('edit-text')}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all w-20 ${activeTool === 'edit-text' ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500' : 'text-gray-600 hover:bg-gray-50'}`}
                 >
                     <Pencil className="h-6 w-6" />
                     <span className="text-xs font-medium">Edit Text</span>
                 </button>

                 <button 
                    onClick={() => setActiveTool('select')}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all w-20 ${activeTool === 'select' ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500' : 'text-gray-600 hover:bg-gray-50'}`}
                 >
                     <Move className="h-6 w-6" />
                     <span className="text-xs font-medium">Select</span>
                 </button>

                 <div className="h-px bg-gray-200 w-full my-1 hidden lg:block"></div>

                 <button 
                    onClick={() => setActiveTool('eraser')}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all w-20 ${activeTool === 'eraser' ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500' : 'text-gray-600 hover:bg-gray-50'}`}
                 >
                     <Eraser className="h-6 w-6" />
                     <span className="text-xs font-medium">Eraser</span>
                 </button>
                 
                 <button 
                    onClick={() => setActiveTool('text')}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all w-20 ${activeTool === 'text' ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500' : 'text-gray-600 hover:bg-gray-50'}`}
                 >
                     <Type className="h-6 w-6" />
                     <span className="text-xs font-medium">Add Text</span>
                 </button>
                 
                 <button 
                    onClick={() => setActiveTool('draw')}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all w-20 ${activeTool === 'draw' ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500' : 'text-gray-600 hover:bg-gray-50'}`}
                 >
                     <PenTool className="h-6 w-6" />
                     <span className="text-xs font-medium">Draw</span>
                 </button>
                 <button 
                    onClick={() => setActiveTool('rect')}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all w-20 ${activeTool === 'rect' ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500' : 'text-gray-600 hover:bg-gray-50'}`}
                 >
                     <Square className="h-6 w-6" />
                     <span className="text-xs font-medium">Box</span>
                 </button>
                 
                 <div className="h-px bg-gray-200 w-full my-1 hidden lg:block"></div>
                 
                 <div className="flex flex-col items-center gap-2">
                     <span className="text-xs text-gray-500">Color</span>
                     <input 
                        type="color" 
                        value={color} 
                        onChange={(e) => setColor(e.target.value)}
                        className="h-8 w-8 rounded-full overflow-hidden cursor-pointer border-none"
                        disabled={activeTool === 'eraser' || activeTool === 'select'}
                     />
                 </div>
             </div>

             {/* Canvas Area */}
             <div className="relative">
                 {showHelp && (
                     <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                         <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                         <div className="flex-1">
                             <h4 className="font-bold text-blue-900 text-sm">How to Edit Text</h4>
                             <p className="text-sm text-blue-800 mt-1">
                                 1. <strong>Edit Text Tool</strong>: Click existing text to modify it.<br/>
                                 2. <strong>Add Text Tool</strong>: Click anywhere to insert new text.<br/>
                                 3. <strong>Select Tool</strong>: Move or delete items you added.
                             </p>
                         </div>
                         <button onClick={() => setShowHelp(false)} className="text-blue-500 hover:text-blue-700">
                             <X className="h-4 w-4" />
                         </button>
                     </div>
                 )}

                 <div className="relative bg-gray-200 shadow-inner overflow-hidden rounded-lg border border-gray-300">
                     {/* Background Canvas (PDF Render) */}
                     <canvas 
                        ref={bgCanvasRef} 
                        className="block"
                     />
                     {/* Foreground Canvas (Interactions) */}
                     <canvas 
                        ref={canvasRef}
                        className="absolute top-0 left-0 touch-none"
                        style={{ cursor: getToolCursor() }}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onTouchStart={handleMouseDown}
                        onTouchMove={handleMouseMove}
                        onTouchEnd={handleMouseUp}
                     />
                     
                     {/* Edit Text Input Overlay */}
                     {editingTextIndex !== null && textItems[editingTextIndex] && (
                         <div 
                             className="absolute bg-white shadow-lg rounded-lg p-2 border border-brand-500 flex gap-2 items-center z-20"
                             style={{
                                 left: textItems[editingTextIndex].x - 10,
                                 top: textItems[editingTextIndex].y - textItems[editingTextIndex].height - 10,
                             }}
                         >
                            <input
                                autoFocus
                                type="text"
                                value={editTextValue}
                                onChange={(e) => setEditTextValue(e.target.value)}
                                className="border border-gray-300 rounded px-2 py-1 text-sm w-48 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                style={{
                                    fontFamily: textItems[editingTextIndex].fontFamily.toLowerCase().includes('serif') ? 'Times New Roman, serif' : 
                                                textItems[editingTextIndex].fontFamily.toLowerCase().includes('mono') ? 'Courier New, monospace' : 'Arial, sans-serif',
                                    fontSize: `${Math.max(12, textItems[editingTextIndex].fontSize)}px`
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') confirmTextEdit();
                                    if (e.key === 'Escape') cancelTextEdit();
                                }}
                            />
                            <button onClick={confirmTextEdit} className="p-1.5 bg-green-500 text-white rounded hover:bg-green-600" title="Confirm">
                                <Check className="h-3 w-3" />
                            </button>
                            <button onClick={cancelTextEdit} className="p-1.5 bg-gray-300 text-gray-700 rounded hover:bg-gray-400" title="Cancel">
                                <X className="h-3 w-3" />
                            </button>
                         </div>
                     )}

                     {/* Add New Text Input Overlay */}
                     {addingTextPos && (
                         <div 
                             className="absolute bg-white shadow-lg rounded-lg p-2 border border-brand-500 flex gap-2 items-center z-20"
                             style={{
                                 left: addingTextPos.x,
                                 top: addingTextPos.y,
                             }}
                         >
                            <input
                                autoFocus
                                type="text"
                                value={addingTextValue}
                                onChange={(e) => setAddingTextValue(e.target.value)}
                                placeholder="Type text here..."
                                className="border border-gray-300 rounded px-2 py-1 text-sm w-48 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                style={{
                                    fontFamily: 'Helvetica, Arial, sans-serif',
                                    fontSize: '16px'
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') confirmAddText();
                                    if (e.key === 'Escape') cancelAddText();
                                }}
                            />
                            <button onClick={confirmAddText} className="p-1.5 bg-green-500 text-white rounded hover:bg-green-600" title="Add">
                                <Check className="h-3 w-3" />
                            </button>
                            <button onClick={cancelAddText} className="p-1.5 bg-gray-300 text-gray-700 rounded hover:bg-gray-400" title="Cancel">
                                <X className="h-3 w-3" />
                            </button>
                         </div>
                     )}
                 </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditPdf;