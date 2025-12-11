import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import TextToPdf from './pages/TextToPdf';
import MergePdf from './pages/MergePdf';
import JpgToPdf from './pages/JpgToPdf';
import RotatePdf from './pages/RotatePdf';
import SplitPdf from './pages/SplitPdf';
import ProtectPdf from './pages/ProtectPdf';
import PdfToJpg from './pages/PdfToJpg';
import CompressPdf from './pages/CompressPdf';
import WatermarkPdf from './pages/WatermarkPdf';
import PageNumbers from './pages/PageNumbers';
import UnlockPdf from './pages/UnlockPdf';
import ExtractText from './pages/ExtractText';
import HtmlToPdf from './pages/HtmlToPdf';
import CropPdf from './pages/CropPdf';
import EditPdf from './pages/EditPdf';
import SignPdf from './pages/SignPdf';
import PdfReader from './pages/PdfReader';
import PdfToWord from './pages/PdfToWord';
import WordToPdf from './pages/WordToPdf';
import ExcelToPdf from './pages/ExcelToPdf';
import PdfToExcel from './pages/PdfToExcel';
import PdfToPpt from './pages/PdfToPpt';
import PptToPdf from './pages/PptToPdf';
import RepairPdf from './pages/RepairPdf';
import ExtractImages from './pages/ExtractImages';
import InfoPage from './pages/InfoPage';

const App: React.FC = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            
            {/* Functional Tools */}
            <Route path="/text-to-pdf" element={<TextToPdf />} />
            <Route path="/merge-pdf" element={<MergePdf />} />
            <Route path="/jpg-to-pdf" element={<JpgToPdf />} />
            <Route path="/pdf-to-jpg" element={<PdfToJpg />} />
            <Route path="/rotate-pdf" element={<RotatePdf />} />
            <Route path="/split-pdf" element={<SplitPdf />} />
            <Route path="/protect-pdf" element={<ProtectPdf />} />
            <Route path="/compress-pdf" element={<CompressPdf />} />
            <Route path="/watermark" element={<WatermarkPdf />} />
            <Route path="/page-numbers" element={<PageNumbers />} />
            <Route path="/unlock-pdf" element={<UnlockPdf />} />
            <Route path="/text-extract" element={<ExtractText />} />
            <Route path="/html-to-pdf" element={<HtmlToPdf />} />
            <Route path="/crop-pdf" element={<CropPdf />} />
            <Route path="/edit-pdf" element={<EditPdf />} />
            <Route path="/sign-pdf" element={<SignPdf />} />
            <Route path="/pdf-reader" element={<PdfReader />} />
            <Route path="/pdf-to-word" element={<PdfToWord />} />
            <Route path="/word-to-pdf" element={<WordToPdf />} />
            <Route path="/excel-to-pdf" element={<ExcelToPdf />} />
            <Route path="/pdf-to-excel" element={<PdfToExcel />} />
            <Route path="/pdf-to-ppt" element={<PdfToPpt />} />
            <Route path="/ppt-to-pdf" element={<PptToPdf />} />
            <Route path="/repair-pdf" element={<RepairPdf />} />
            <Route path="/image-extract" element={<ExtractImages />} />
            <Route path="/dark-mode" element={<PdfReader />} />

            {/* Info Pages */}
            <Route path="/about" element={<InfoPage type="about" />} />
            <Route path="/privacy" element={<InfoPage type="privacy" />} />
            <Route path="/terms" element={<InfoPage type="terms" />} />
            <Route path="/contact" element={<InfoPage type="contact" />} />
            <Route path="/business" element={<InfoPage type="business" />} />
            <Route path="/education" element={<InfoPage type="education" />} />
            <Route path="/developers" element={<InfoPage type="developers" />} />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;