import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
import { convertHtmlToPdf, extractTextFromPdf, pdfToImages, generatePdfFromText } from './pdfService';

// Helper to download string content as file
const downloadFile = (content: any, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// Word to PDF: Convert DOCX -> HTML -> PDF
export const wordToPdf = async (file: File) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        // Wrap with proper HTML structure and styles for PDF conversion
        const html = `
            <div style="font-family: 'Helvetica', 'Arial', sans-serif; line-height: 1.6; color: #333; padding: 20px;">
                ${result.value}
            </div>
        `;
        await convertHtmlToPdf(html);
        return true;
    } catch (error) {
        console.error("Word to PDF Error", error);
        throw error;
    }
};

// Excel to PDF: Convert XLSX -> HTML Table -> PDF
export const excelToPdf = async (file: File) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer);
        
        // Combine all sheets or just use first one? Let's try to do all if small, but safe to do first active.
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Generate HTML with some basic styling
        const htmlTable = XLSX.utils.sheet_to_html(worksheet);
        
        const html = `
            <div style="font-family: 'Helvetica', 'Arial', sans-serif; padding: 20px;">
                <h2 style="text-align:center; margin-bottom: 20px; color: #444;">${file.name}</h2>
                <div style="overflow-x:auto;">
                    <style>
                        table { border-collapse: collapse; width: 100%; border: 1px solid #eee; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 11px; color: #555; }
                        tr:nth-child(even) { background-color: #f9f9f9; }
                        tr:hover { background-color: #f1f1f1; }
                        th { background-color: #f4f4f4; color: #333; font-weight: bold; }
                    </style>
                    ${htmlTable}
                </div>
            </div>
        `;
        await convertHtmlToPdf(html);
        return true;
    } catch (error) {
        console.error("Excel to PDF Error", error);
        throw error;
    }
};

// PDF to Excel: Extract text -> simple logic to CSV/XLSX
export const pdfToExcel = async (file: File) => {
    try {
        const text = await extractTextFromPdf(file);
        // Simple heuristic: Treat newlines as rows
        const rows = text.split('\n').filter(line => line.trim()).map(line => [line]);
        
        const worksheet = XLSX.utils.aoa_to_sheet(rows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        
        XLSX.writeFile(workbook, `${file.name.replace('.pdf', '')}.xlsx`);
        return true;
    } catch (error) {
        console.error("PDF to Excel Error", error);
        throw error;
    }
};

// PDF to PPT: Convert pages to images -> Slides
export const pdfToPpt = async (file: File) => {
    try {
        const images = await pdfToImages(file);
        const pres = new PptxGenJS();
        
        for (const imgData of images) {
            const slide = pres.addSlide();
            // Fit image to slide
            slide.addImage({ data: imgData, x: 0, y: 0, w: "100%", h: "100%" });
        }
        
        await pres.writeFile({ fileName: `${file.name.replace('.pdf', '')}.pptx` });
        return true;
    } catch (error) {
        console.error("PDF to PPT Error", error);
        throw error;
    }
};

// PPT to PDF: Parse PPTX structure and extract text to PDF
export const pptToPdf = async (file: File) => {
    try {
       const zip = new JSZip();
       const content = await zip.loadAsync(file);
       
       // Find slides
       const slides = Object.keys(content.files).filter(name => name.match(/ppt\/slides\/slide\d+\.xml/));
       // Sort naturally
       slides.sort((a, b) => {
          const matchA = a.match(/slide(\d+)\.xml/);
          const matchB = b.match(/slide(\d+)\.xml/);
          const numA = matchA ? parseInt(matchA[1]) : 0;
          const numB = matchB ? parseInt(matchB[1]) : 0;
          return numA - numB;
       });

       let extractedText = "";

       for (const slideFilename of slides) {
           const slideXmlStr = await content.files[slideFilename].async("string");
           const parser = new DOMParser();
           const xmlDoc = parser.parseFromString(slideXmlStr, "text/xml");
           
           // Extract text <a:t>
           const textNodes = xmlDoc.getElementsByTagName("a:t");
           let slideText = "";
           for (let i = 0; i < textNodes.length; i++) {
               slideText += textNodes[i].textContent + " ";
           }
           
           const slideNum = slideFilename.match(/slide(\d+)\.xml/)?.[1] || '?';
           if (slideText.trim()) {
               extractedText += `[Slide ${slideNum}]\n${slideText.trim()}\n\n`;
           }
       }
       
       if (!extractedText.trim()) {
           throw new Error("No text content found in slides. Layouts might be image-only.");
       }

       // Convert text to PDF
       await generatePdfFromText(extractedText, {
           fontSize: 12,
           fontFamily: 'helvetica',
           alignment: 'left',
           lineSpacing: 1.5,
           margin: 40,
           pageSize: 'a4',
           orientation: 'portrait'
       });
       return true;
    } catch (error) {
        console.error("PPT to PDF Error", error);
        throw error;
    }
};
