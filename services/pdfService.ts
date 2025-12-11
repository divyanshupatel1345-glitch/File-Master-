import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { PDFDocument, degrees, StandardFonts, rgb, LineCapStyle, LineJoinStyle } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import { TextToPdfOptions } from '../types';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://aistudiocdn.com/pdfjs-dist@^4.0.379/build/pdf.worker.min.mjs`;

// Ensure html2canvas is available globally for jsPDF's html method if needed
(window as any).html2canvas = html2canvas;

// Helper to download a blob
const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  // Add a small delay before revoking the URL to ensure the download starts in all browsers
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 100);
};

export interface EditAction {
    type: 'text' | 'rect' | 'draw';
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    text?: string;
    color?: string; // Hex code
    size?: number;
    fontFamily?: string; // 'serif' | 'sans-serif' | 'monospace'
    points?: {x: number, y: number}[]; // For drawing
    isFilled?: boolean; // For eraser/filled rects
}

// Parse hex color to RGB (0-1 range for pdf-lib)
const hexToRgb = (hex: string) => {
    // Handle short hex like #fff
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#000000');
    return result ? {
        r: parseInt(result[1], 16) / 255,
        g: parseInt(result[2], 16) / 255,
        b: parseInt(result[3], 16) / 255
    } : { r: 0, g: 0, b: 0 };
}

export const saveEditedPdf = async (file: File, actions: EditAction[], pageIndex: number, canvasWidth: number, canvasHeight: number) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        
        // Embed Standard Fonts
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const timesFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const courierFont = await pdfDoc.embedFont(StandardFonts.Courier);

        const pages = pdfDoc.getPages();
        
        // Use the specified page, or default to first if out of bounds
        const page = pages[pageIndex] || pages[0];
        const { width: pdfWidth, height: pdfHeight } = page.getSize();

        // Calculate scaling factors to map Canvas coordinates to PDF coordinates
        const scaleX = pdfWidth / canvasWidth;
        const scaleY = pdfHeight / canvasHeight;

        for (const action of actions) {
            const color = hexToRgb(action.color || '#000000');
            const pdfColor = rgb(color.r, color.g, color.b);

            if (action.type === 'text' && action.text && action.x !== undefined && action.y !== undefined) {
                // PDF Coordinates start at bottom-left, Canvas at top-left
                // action.y is the baseline from top in canvas
                const x = action.x * scaleX;
                const y = pdfHeight - (action.y * scaleY); // Convert top-down Y to bottom-up Y
                const size = (action.size || 16) * scaleY; // Approximate scaling for font size

                // Determine Font
                let font = helveticaFont;
                if (action.fontFamily) {
                    const f = action.fontFamily.toLowerCase();
                    if (f.includes('times') || f.includes('serif')) font = timesFont;
                    else if (f.includes('courier') || f.includes('mono')) font = courierFont;
                }

                page.drawText(action.text, {
                    x: x,
                    y: y, 
                    size: size,
                    font: font,
                    color: pdfColor,
                });
            } else if (action.type === 'rect' && action.x !== undefined && action.y !== undefined && action.width && action.height) {
                const x = action.x * scaleX;
                // PDF drawRectangle 'y' is the bottom-left corner of the rect.
                // Canvas 'y' is the top-left corner.
                // So PDF y = (PageHeight - (canvasY + canvasHeight))
                const h = action.height * scaleY;
                const y = pdfHeight - ((action.y * scaleY) + h); 
                const w = action.width * scaleX;

                if (action.isFilled) {
                     page.drawRectangle({
                        x: x,
                        y: y,
                        width: w,
                        height: h,
                        color: pdfColor, // Fill
                        borderColor: pdfColor,
                        borderWidth: 0,
                    });
                } else {
                     page.drawRectangle({
                        x: x,
                        y: y,
                        width: w,
                        height: h,
                        borderColor: pdfColor,
                        borderWidth: 2 * scaleX,
                    });
                }
            } else if (action.type === 'draw' && action.points && action.points.length > 1) {
                const pathPoints = action.points.map(p => ({
                    x: p.x * scaleX,
                    y: pdfHeight - (p.y * scaleY)
                }));

                if (pathPoints.length > 0) {
                   for(let i=0; i < pathPoints.length - 1; i++) {
                       page.drawLine({
                           start: pathPoints[i],
                           end: pathPoints[i+1],
                           thickness: 2 * scaleX,
                           color: pdfColor,
                           opacity: 1,
                           lineCap: LineCapStyle.Round,
                           lineJoin: LineJoinStyle.Round,
                       });
                   }
                }
            }
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `edited_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Edit PDF Save Error", error);
        throw error;
    }
}

export const generatePdfFromText = (text: string, options: TextToPdfOptions) => {
  // If Universal mode is selected, we use DOM snapshotting (html2canvas via jsPDF)
  if (options.scriptMode === 'universal') {
     return new Promise<void>((resolve, reject) => {
         try {
             const container = document.createElement('div');
             const widthPt = options.pageSize === 'a4' ? 595.28 : 612; 
             const widthPx = widthPt;
             
             container.style.width = `${widthPx}pt`;
             container.style.padding = `${options.margin}pt`;
             container.style.boxSizing = 'border-box';
             container.style.backgroundColor = 'white';
             container.style.color = 'black';
             
             let fontFamily = 'Helvetica, Arial, sans-serif';
             if (options.fontFamily === 'times') fontFamily = "'Times New Roman', serif";
             if (options.fontFamily === 'courier') fontFamily = "'Courier New', monospace";
             
             container.style.fontFamily = fontFamily;
             container.style.fontSize = `${options.fontSize}pt`;
             container.style.lineHeight = `${options.lineSpacing}`;
             container.style.textAlign = options.alignment;
             container.style.whiteSpace = 'pre-wrap';
             container.style.wordBreak = 'break-word';
             container.innerText = text;

             container.style.position = 'absolute';
             container.style.left = '-9999px';
             container.style.top = '0';
             
             document.body.appendChild(container);

             const doc = new jsPDF({
                 orientation: options.orientation,
                 unit: 'pt',
                 format: options.pageSize
             });

             doc.html(container, {
                 callback: function (pdf) {
                     pdf.save('document.pdf');
                     document.body.removeChild(container);
                     resolve();
                 },
                 x: 0,
                 y: 0,
                 width: widthPt,
                 windowWidth: widthPt,
                 autoPaging: 'text',
                 margin: [0, 0, 0, 0]
             });
         } catch (e) {
             reject(e);
         }
     });
  }

  // STANDARD MODE
  try {
    const doc = new jsPDF({
      orientation: options.orientation,
      unit: 'pt',
      format: options.pageSize
    });

    const fontMap: Record<string, string> = {
      'helvetica': 'helvetica',
      'times': 'times',
      'courier': 'courier'
    };

    doc.setFont(fontMap[options.fontFamily] || 'helvetica');
    doc.setFontSize(options.fontSize);

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = options.margin;
    const maxWidth = pageWidth - (margin * 2);
    
    const lines = doc.splitTextToSize(text, maxWidth);
    
    let y = margin + options.fontSize; 
    const lineHeight = options.fontSize * options.lineSpacing;

    for (let i = 0; i < lines.length; i++) {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin + options.fontSize;
      }
      
      let x = margin;
      if (options.alignment === 'center') {
        x = pageWidth / 2;
      } else if (options.alignment === 'right') {
        x = pageWidth - margin;
      }
      
      doc.text(lines[i], x, y, { align: options.alignment as any });
      y += lineHeight;
    }

    doc.save('document.pdf');
    return Promise.resolve(true);
  } catch (error) {
    console.error("PDF Generation Error", error);
    throw error;
  }
};

export const mergePdfs = async (files: File[]) => {
  try {
    const mergedPdf = await PDFDocument.create();
    
    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const pdfBytes = await mergedPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    downloadBlob(blob, `merged_${Date.now()}.pdf`);
    return true;
  } catch (error) {
    console.error("Merge Error", error);
    throw error;
  }
};

export const imagesToPdf = async (files: File[]) => {
    try {
        const doc = new jsPDF();
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const imageUrl = URL.createObjectURL(file);
            
            const img = new Image();
            img.src = imageUrl;
            await new Promise(resolve => { img.onload = resolve; });

            const imgWidth = doc.internal.pageSize.getWidth();
            const imgHeight = (img.height * imgWidth) / img.width;
            
            if (i > 0) doc.addPage();
            doc.addImage(img, 'JPEG', 0, 0, imgWidth, imgHeight);
        }
        
        doc.save(`images_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Image to PDF Error", error);
        throw error;
    }
}

export const rotatePdf = async (file: File, rotation: number) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = pdfDoc.getPages();
    
    pages.forEach(page => {
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees(currentRotation + rotation));
    });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    downloadBlob(blob, `rotated_${Date.now()}.pdf`);
    return true;
  } catch (error) {
    console.error("Rotate Error", error);
    throw error;
  }
};

export const splitPdf = async (file: File, fromPage: number, toPage: number) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const sourcePdf = await PDFDocument.load(arrayBuffer);
    const newPdf = await PDFDocument.create();
    
    const pageCount = sourcePdf.getPageCount();
    
    const start = Math.max(0, fromPage - 1);
    const end = Math.min(pageCount - 1, toPage - 1);
    
    if (start > end) throw new Error("Invalid page range");

    const pageIndices = [];
    for(let i = start; i <= end; i++) pageIndices.push(i);

    const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
    copiedPages.forEach(page => newPdf.addPage(page));

    const pdfBytes = await newPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    downloadBlob(blob, `split_${fromPage}-${toPage}_${Date.now()}.pdf`);
    return true;
  } catch (error) {
    console.error("Split Error", error);
    throw error;
  }
};

export const protectPdf = async (file: File, password: string) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    
    const pdfBytes = await pdfDoc.save({
      userPassword: password,
      ownerPassword: password,
      encryptionStrength: 128,
    });

    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    downloadBlob(blob, `protected_${Date.now()}.pdf`);
    return true;
  } catch (error) {
    console.error("Protect Error", error);
    throw error;
  }
};

export const pdfToImages = async (file: File): Promise<string[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const images: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (!context) continue;

      await page.render({ canvasContext: context, viewport: viewport }).promise;
      images.push(canvas.toDataURL('image/jpeg', 0.85));
    }

    return images;
  } catch (error) {
    console.error("PDF to Images Error", error);
    throw error;
  }
};

export const extractTextFromPdf = async (file: File): Promise<string> => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += `[Page ${i}]\n${pageText}\n\n`;
        }

        return fullText;
    } catch (error) {
        console.error("Extract Text Error", error);
        throw error;
    }
};

export const convertHtmlToPdf = async (html: string) => {
    try {
        const container = document.createElement('div');
        container.innerHTML = html;
        container.style.width = '595.28pt'; // A4 width
        container.style.padding = '20px';
        container.style.boxSizing = 'border-box';
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        document.body.appendChild(container);

        const doc = new jsPDF({
            unit: 'pt',
            format: 'a4'
        });

        await new Promise<void>((resolve) => {
            doc.html(container, {
                callback: function (pdf) {
                    pdf.save('document.pdf');
                    document.body.removeChild(container);
                    resolve();
                },
                x: 0,
                y: 0,
                width: 595.28,
                windowWidth: 595.28,
                autoPaging: 'text',
                margin: [20, 20, 20, 20]
            });
        });
        
        return true;
    } catch (error) {
        console.error("HTML to PDF Error", error);
        throw error;
    }
};

export const convertPdfToWord = async (file: File) => {
    try {
        const text = await extractTextFromPdf(file);
        
        // Create a simple HTML document for Word
        const html = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Document</title></head>
            <body>
                <div style="font-family: Arial, sans-serif; white-space: pre-wrap;">
                    ${text}
                </div>
            </body>
            </html>
        `;
        
        const blob = new Blob([html], { type: 'application/msword' });
        downloadBlob(blob, `${file.name.replace('.pdf', '')}.doc`);
        return true;
    } catch (error) {
        console.error("PDF to Word Error", error);
        throw error;
    }
};

export const watermarkPdf = async (file: File, watermarkText: string) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const pages = pdfDoc.getPages();

        for (const page of pages) {
            const { width, height } = page.getSize();
            page.drawText(watermarkText, {
                x: width / 2 - (watermarkText.length * 15), 
                y: height / 2,
                size: 50,
                font: helveticaFont,
                color: rgb(0.75, 0.75, 0.75),
                rotate: degrees(45),
                opacity: 0.5,
            });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `watermarked_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Watermark Error", error);
        throw error;
    }
};

export const addPageNumbers = async (file: File) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const pages = pdfDoc.getPages();
        const totalPages = pages.length;

        for (let i = 0; i < totalPages; i++) {
            const page = pages[i];
            const { width } = page.getSize();
            const text = `${i + 1} / ${totalPages}`;
            page.drawText(text, {
                x: width / 2 - 20,
                y: 20,
                size: 12,
                font: helveticaFont,
                color: rgb(0, 0, 0),
            });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `numbered_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Page Numbers Error", error);
        throw error;
    }
};

export const unlockPdf = async (file: File, password: string) => {
    // Note: PDF.js and pdf-lib have limited ability to decrypt protected files client-side if they use high encryption.
    // This is a best-effort implementation for standard encryption.
    try {
        const arrayBuffer = await file.arrayBuffer();
        // Try to load with password
        // pdf-lib load throws if encrypted and no password or wrong password
        // but it doesn't support all encryption types.
        
        // If the user provides a password, we try to load it. 
        // Note: pdf-lib 'load' doesn't take a password parameter directly in the same way for decryption in all versions,
        // but we can try passing the `ignoreEncryption: true` and see if we can save it, or standard `load`.
        // Actually, pdf-lib load() supports `password` in options.
        
        const pdfDoc = await PDFDocument.load(arrayBuffer, { password });
        
        // Saving it creates a new file without password unless we set one.
        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `unlocked_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Unlock Error", error);
        throw error;
    }
};

export const cropPdf = async (file: File, marginPt: number) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();

        for (const page of pages) {
            const { x, y, width, height } = page.getMediaBox();
            page.setMediaBox(
                x + marginPt, 
                y + marginPt, 
                width - (marginPt * 2), 
                height - (marginPt * 2)
            );
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `cropped_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Crop Error", error);
        throw error;
    }
};

export const compressPdf = async (file: File, options: { 
    compressionLevel?: 'low' | 'medium' | 'high', 
    removeMetadata?: boolean,
    flattenForms?: boolean 
} = {}) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        
        if (options.removeMetadata) {
            pdfDoc.setTitle('');
            pdfDoc.setAuthor('');
            pdfDoc.setSubject('');
            pdfDoc.setKeywords([]);
            pdfDoc.setProducer('');
            pdfDoc.setCreator('');
        }

        if (options.flattenForms) {
            const form = pdfDoc.getForm();
            try {
                form.flatten();
            } catch (e) {
                // Ignore if no form
            }
        }
        
        // PDF-lib doesn't have a direct "compression level" setting for image re-sampling.
        // For true compression (downsampling images), we would need to iterate objects and re-encode images,
        // which is complex client-side.
        // However, we can use `useObjectStreams: false` for compatibility or `true` (default) for size.
        // We will just save it, which often cleans up the structure (garbage collection).
        
        const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `optimized_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Compress Error", error);
        throw error;
    }
};

export const signPdf = async (file: File, signatureImage: string) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0]; // Default to first page for now
        const { width, height } = firstPage.getSize();

        const pngImage = await pdfDoc.embedPng(signatureImage);
        const pngDims = pngImage.scale(0.5);

        firstPage.drawImage(pngImage, {
            x: width / 2 - pngDims.width / 2,
            y: height / 2 - pngDims.height / 2,
            width: pngDims.width,
            height: pngDims.height,
        });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        downloadBlob(blob, `signed_${Date.now()}.pdf`);
        return true;
    } catch (error) {
        console.error("Sign Error", error);
        throw error;
    }
};