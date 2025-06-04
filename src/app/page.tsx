
"use client";

import type { ChangeEvent} from 'react';
import React, { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js'; // Import Tesseract for client-side use
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Download, AlertCircle, CheckCircle, LinkIcon, UploadCloud, Languages } from 'lucide-react';
import LoadingIndicator from '@/components/loading-indicator';
import { processPageImageAction, type OcrEngineType } from './actions';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';


// Configure PDF.js worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
}

type SelectableEngineOption = 'Google Cloud Vision' | 'Tesseract' | 'Transkribus';

interface OcrLanguage {
  value: string;
  label: string;
}

const ocrLanguages: OcrLanguage[] = [
    { value: 'afr', label: 'Afrikaans' },
    { value: 'amh', label: 'አማርኛ' },
    { value: 'ara', label: 'العربية' },
    { value: 'asm', label: 'অসমীয়া' },
    { value: 'aze', label: 'azərbaycanca' },
    { value: 'aze_cyrl', label: 'Azərbaycan (qədim yazı)' },
    { value: 'bel', label: 'беларуская' },
    { value: 'bul', label: 'български' },
    { value: 'ben', label: 'বাংলা' },
    { value: 'bod', label: 'བོད་ཡིག' },
    { value: 'bre', label: 'brezhoneg' },
    { value: 'bos', label: 'bosanski' },
    { value: 'cat', label: 'català' },
    { value: 'ceb', label: 'Cebuano' },
    { value: 'chr', label: 'ᏣᎳᎩ' },
    { value: 'ces', label: 'čeština' },
    { value: 'cos', label: 'Corsican' },
    { value: 'cym', label: 'Cymraeg' },
    { value: 'dan', label: 'dansk' },
    { value: 'deu', label: 'Deutsch' },
    { value: 'frk', label: 'Deutsch (Fraktur)' },
    { value: 'deu_latf', label: 'Deutsch (Fraktur)' },
    { value: 'dzo', label: 'ཇོང་ཁ' },
    { value: 'ell', label: 'Ελληνικά' },
    { value: 'eng', label: 'English' },
    { value: 'enm', label: 'Middle English (1100-1500)' },
    { value: 'epo', label: 'Esperanto' },
    { value: 'spa', label: 'español' },
    { value: 'spa_old', label: 'Spanish old' },
    { value: 'est', label: 'eesti' },
    { value: 'eus', label: 'euskara' },
    { value: 'fas', label: 'فارسی' },
    { value: 'fin', label: 'suomi' },
    { value: 'fao', label: 'føroyskt' },
    { value: 'fra', label: 'français' },
    { value: 'frm', label: 'moyen français (1400-1600)' },
    { value: 'fry', label: 'Frysk' },
    { value: 'gle', label: 'Gaeilge' },
    { value: 'gla', label: 'Gàidhlig' },
    { value: 'glg', label: 'galego' },
    { value: 'grc', label: 'Ἀρχαία ἑλληνικὴ' },
    { value: 'guj', label: 'ગુજરાતી' },
    { value: 'heb', label: 'עברית' },
    { value: 'hin', label: 'हिन्दी' },
    { value: 'hrv', label: 'hrvatski' },
    { value: 'hat', label: 'Kreyòl ayisyen' },
    { value: 'hun', label: 'magyar' },
    { value: 'hye', label: 'Հայերեն' },
    { value: 'ind', label: 'Bahasa Indonesia' },
    { value: 'isl', label: 'íslenska' },
    { value: 'ita', label: 'italiano' },
    { value: 'ita_old', label: 'Italian - Old' },
    { value: 'iku', label: 'Inuktitut' },
    { value: 'jpn', label: '日本語' },
    { value: 'jav', label: 'Basa Jawa' },
    { value: 'kat', label: 'ქართული' },
    { value: 'kat_old', label: 'Georgian - Old' },
    { value: 'kaz', label: 'қазақша' },
    { value: 'khm', label: 'ភាសាខ្មែរ' },
    { value: 'kan', label: 'ಕನ್ನಡ' },
    { value: 'kor', label: '한국어' },
    { value: 'kir', label: 'Кыргызча' },
    { value: 'kor_vert', label: 'Korean (vertical)' },
    { value: 'kmr', label: 'Kurmanji (Kurdish - Latin Script)' },
    { value: 'ltz', label: 'Luxembourgish' },
    { value: 'lat', label: 'Latina' },
    { value: 'lao', label: 'ລາວ' },
    { value: 'lit', label: 'lietuvių' },
    { value: 'lav', label: 'latviešu' },
    { value: 'mri', label: 'Māori' },
    { value: 'mkd', label: 'македонски' },
    { value: 'mal', label: 'മലയാളം' },
    { value: 'mon', label: 'монгол' },
    { value: 'mar', label: 'मराठी' },
    { value: 'msa', label: 'Bahasa Melayu' },
    { value: 'mlt', label: 'Malti' },
    { value: 'mya', label: 'မြန်မာဘာသာ' },
    { value: 'nep', label: 'नेपाली' },
    { value: 'nld', label: 'Dutch' },
    { value: 'nor', label: 'norsk bokmål' },
    { value: 'oci', label: 'occitan' },
    { value: 'ori', label: 'ଓଡ଼ିଆ' },
    { value: 'pan', label: 'ਪੰਜਾਬੀ' },
    { value: 'pol', label: 'polski' },
    { value: 'pus', label: 'پښتو' },
    { value: 'por', label: 'português' },
    { value: 'que', label: 'Runa Simi' },
    { value: 'ron', label: 'română' },
    { value: 'rus', label: 'русский' },
    { value: 'san', label: 'संस्कृतम्' },
    { value: 'sin', label: 'සිංහල' },
    { value: 'slk', label: 'slovenčina' },
    { value: 'slv', label: 'slovenščina' },
    { value: 'sqi', label: 'shqip' },
    { value: 'srp', label: 'српски / srpski' },
    { value: 'srp_latn', label: 'Српски (латиница)' },
    { value: 'sun', label: 'Basa Sunda' },
    { value: 'swe', label: 'svenska' },
    { value: 'swa', label: 'Kiswahili' },
    { value: 'syr', label: 'leššānā Suryāyā' },
    { value: 'tam', label: 'தமிழ்' },
    { value: 'tel', label: 'తెలుగు' },
    { value: 'tgk', label: 'тоҷикӣ' },
    { value: 'tha', label: 'ไทย' },
    { value: 'tir', label: 'ትግርኛ' },
    { value: 'fil', label: 'Tagalog' },
    { value: 'ton', label: 'lea faka-Tonga' },
    { value: 'tur', label: 'Türkçe' },
    { value: 'tat', label: 'татарча/tatarça' },
    { value: 'ukr', label: 'українська' },
    { value: 'urd', label: 'اردو' },
    { value: 'uig', label: 'Uighur; Uyghur' },
    { value: 'uzb', label: 'oʻzbekcha/ўзбекча' },
    { value: 'uzb_cyrl', label: 'ўзбекча' },
    { value: 'vie', label: 'Tiếng Việt' },
    { value: 'yid', label: 'ייִדיש' },
    { value: 'yor', label: 'Yorùbá' },
    { value: 'chi_sim', label: '中文' },
    { value: 'chi_tra', label: '中文（繁體)' },
];


// Function to convert canvas image to grayscale
const convertToGrayscale = (context: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = context.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    data[i] = avg; // red
    data[i + 1] = avg; // green
    data[i + 2] = avg; // blue
  }
  context.putImageData(imageData, 0, 0);
};

// Function to binarize a grayscaled canvas image
const binarizeImage = (context: CanvasRenderingContext2D, width: number, height: number, threshold: number = 128) => {
  const imageData = context.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    // Assuming image is already grayscaled, so R=G=B
    const grayValue = data[i];
    const binaryValue = grayValue < threshold ? 0 : 255;
    data[i] = binaryValue; // red
    data[i + 1] = binaryValue; // green
    data[i + 2] = binaryValue; // blue
    // Alpha (data[i+3]) remains unchanged
  }
  context.putImageData(imageData, 0, 0);
};


export default function OcrPage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrlInput, setPdfUrlInput] = useState<string>('');
  const [processingSource, setProcessingSource] = useState<'file' | 'url' | null>(null);

  const [selectedEngine, setSelectedEngine] = useState<SelectableEngineOption>('Tesseract');
  const [selectedOcrLanguage, setSelectedOcrLanguage] = useState<string>('eng'); // Default to English
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const [overallProgress, setOverallProgress] = useState(0);
  const [processedText, setProcessedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
      setPdfUrlInput('');
      setError(null);
      setProcessedText(null);
      setProcessingSource('file');
    } else {
      setPdfFile(null);
      setError(file ? "Please select a valid PDF file." : null);
      toast({ title: "Invalid File", description: "Please upload a PDF document.", variant: "destructive" });
    }
  };

  const handleUrlInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPdfUrlInput(event.target.value);
    setPdfFile(null);
    setError(null);
    setProcessedText(null);
    if (event.target.value) {
        setProcessingSource('url');
    } else {
        setProcessingSource(null);
    }
  };

  const getFileName = (): string => {
    if (processingSource === 'file' && pdfFile) {
      return pdfFile.name.replace(/\.pdf$/i, '.txt');
    }
    if (processingSource === 'url' && pdfUrlInput) {
      try {
        const path = new URL(pdfUrlInput).pathname;
        const parts = path.split('/');
        const lastPart = parts.pop() || 'document';
        return lastPart.endsWith('.pdf') ? lastPart.replace(/\.pdf$/i, '.txt') : `${lastPart}.txt`;
      } catch (e) {
        // fallback
      }
    }
    return 'ocr_output.txt';
  };


  const handleProcessPdf = async () => {
    let pdfDataSource: ArrayBuffer | string;
    let sourceDescription: string;

    if (processingSource === 'file' && pdfFile) {
        pdfDataSource = await pdfFile.arrayBuffer();
        sourceDescription = `file "${pdfFile.name}"`;
    } else if (processingSource === 'url' && pdfUrlInput) {
        try {
            new URL(pdfUrlInput); // Basic validation
            pdfDataSource = pdfUrlInput;
            sourceDescription = `URL "${pdfUrlInput}"`;
        } catch (_) {
            setError('Invalid URL format. Please enter a valid PDF URL.');
            toast({ title: 'Invalid URL', description: 'The entered URL is not valid.', variant: 'destructive' });
            setIsProcessing(false);
            return;
        }
    } else {
        setError('Please select a PDF file or enter a PDF URL.');
        toast({ title: 'No PDF Source', description: 'Please select a PDF file or enter a PDF URL.', variant: 'destructive' });
        return;
    }

    setIsProcessing(true);
    setProgressMessage('Starting processing...');
    setOverallProgress(0);
    setError(null);
    setProcessedText(null);
    let accumulatedText = '';
    const currentSelectedLanguageLabel = ocrLanguages.find(l => l.value === selectedOcrLanguage)?.label || selectedOcrLanguage;


    try {
      setProgressMessage(`Loading PDF from ${sourceDescription}...`);
      const loadingTask = pdfjsLib.getDocument(pdfDataSource);
      const pdf: PDFDocumentProxy = await loadingTask.promise;
      const numPages = pdf.numPages;

      setProgressMessage(`Processing ${numPages} page(s) with ${selectedEngine} for language: ${currentSelectedLanguageLabel}...`);

      for (let i = 1; i <= numPages; i++) {
        setOverallProgress(Math.round((i / numPages) * 100));
        setProgressMessage(`Preparing page ${i} of ${numPages} for ${selectedEngine} (${currentSelectedLanguageLabel})...`);

        const page: PDFPageProxy = await pdf.getPage(i);
        const scale = selectedEngine === 'Tesseract' ? 2.0 : 1.0; // Use higher scale for Tesseract client-side
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true }); // willReadFrequently for performance
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        let pageResultText = '';

        if (context) {
          await page.render({ canvasContext: context, viewport: viewport }).promise;

          if (selectedEngine === 'Tesseract') {
            setProgressMessage(`Preprocessing page ${i} (Grayscale & Binarize) for Tesseract (${currentSelectedLanguageLabel})...`);
            convertToGrayscale(context, canvas.width, canvas.height);
            binarizeImage(context, canvas.width, canvas.height); // Binarization step added

            setProgressMessage(`Extracting text from page ${i} using Tesseract (client-side, ${currentSelectedLanguageLabel})...`);
            try {
              const tesseractResult = await Tesseract.recognize(
                canvas, // Pass the canvas directly
                selectedOcrLanguage, // Pass the selected language code
                { logger: m => {
                    console.log(m); // For debugging Tesseract.js progress
                    if (m.status === 'recognizing text') {
                        setProgressMessage(`Recognizing text on page ${i} (${Math.round(m.progress * 100)}%)...`);
                    } else if (m.status === 'downloading') {
                        setProgressMessage(`Downloading ${m.data} for Tesseract...`);
                    } else if (m.status.startsWith('loading language')) {
                        setProgressMessage(`Loading language data for ${currentSelectedLanguageLabel}...`);
                    }
                  }
                }
              );
              pageResultText = tesseractResult.data.text;
              if (!pageResultText || pageResultText.trim() === "") {
                  console.warn(`Tesseract.js (client) returned no text for page ${i} with language ${selectedOcrLanguage}.`);
                  pageResultText = `[No text extracted by Tesseract.js (client) for page ${i} with language ${selectedOcrLanguage}]`;
              }
              accumulatedText += `--- Page ${i} (Processed by ${selectedEngine} - Client, Lang: ${selectedOcrLanguage}) ---\n${pageResultText}\n--- End of Page ${i} ---\n\n`;
            } catch (tessError: any) {
                console.error(`Client-side Tesseract.js error for page ${i} with language ${selectedOcrLanguage}:`, tessError);
                throw new Error(`Client-side Tesseract.js processing failed for page ${i} (Lang: ${selectedOcrLanguage}). Details: ${tessError.message}`);
            }
          } else {
            // Fallback for other engines (Google Cloud Vision, Transkribus placeholders)
            const imageDataUri = canvas.toDataURL('image/png');
            setProgressMessage(`Sending page ${i} to server for ${selectedEngine} processing (Lang: ${currentSelectedLanguageLabel})...`);
            const serverActionResult = await processPageImageAction({
              pageNumber: i,
              imageDataUri: imageDataUri,
              engineName: selectedEngine as OcrEngineType, // Cast is safe here
            });
            accumulatedText += serverActionResult.ocrText; // Note: Server action currently doesn't use selectedOcrLanguage
          }
        }
        // Clean up canvas to free memory
        canvas.width = 0;
        canvas.height = 0;
      }

      setProcessedText(accumulatedText);
      toast({
        title: 'Processing Complete',
        description: (
          <div className="flex items-center">
            <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
            <span>PDF processed successfully using {selectedEngine} for {currentSelectedLanguageLabel}! You can now download the text.</span>
          </div>
        ),
        duration: 5000
      });

    } catch (err: any) {
      console.error("Processing error:", err);
      let errorMessage = `Processing failed: ${err.message || 'Unknown error'}`;
       if (err.message?.includes('Missing PDF') || err.message?.includes('network error') || err.message?.includes('Unexpected PDF structure')) {
        errorMessage = `Failed to fetch or parse PDF from ${sourceDescription}. Please check the source and ensure it's accessible and a valid PDF. For URLs, also check CORS policy.`;
      }
      setError(errorMessage);
      toast({ title: 'Processing Error', description: errorMessage, variant: 'destructive', duration: 10000 });
    } finally {
      setIsProcessing(false);
      setProgressMessage('');
      setOverallProgress(0);
    }
  };

  const handleDownloadText = () => {
    if (!processedText) return;
    const blob = new Blob([processedText], { type: 'text/plain;charset=utf--8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = getFileName();
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: 'Download Started', description: `${fileName} is downloading.`});
  };

  const canProcess = !!( (processingSource === 'file' && pdfFile) || (processingSource === 'url' && pdfUrlInput) );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-background">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline text-primary">Wikisource OCR</CardTitle>
          <CardDescription className="text-lg">Upload a PDF or enter a URL, choose an OCR engine & language, and extract text.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

          <div className="space-y-2">
            <Label htmlFor="pdf-file-input" className="text-base">Upload PDF File</Label>
            <div className="flex items-center space-x-2">
                <UploadCloud className="h-5 w-5 text-muted-foreground" />
                <Input
                    id="pdf-file-input"
                    type="file"
                    accept="application/pdf"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                    disabled={isProcessing}
                />
            </div>
            {pdfFile && <p className="text-sm text-muted-foreground mt-1">Selected file: <span className="font-medium text-foreground">{pdfFile.name}</span></p>}
          </div>

          <div className="flex items-center my-4">
            <span className="flex-grow border-t border-border"></span>
            <span className="mx-4 text-muted-foreground text-sm">OR</span>
            <span className="flex-grow border-t border-border"></span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pdf-url-input" className="text-base">Enter PDF Document URL</Label>
            <div className="flex items-center space-x-2">
                <LinkIcon className="h-5 w-5 text-muted-foreground" />
                <Input
                    id="pdf-url-input"
                    type="url"
                    placeholder="https://example.com/document.pdf"
                    value={pdfUrlInput}
                    onChange={handleUrlInputChange}
                    className="w-full"
                    disabled={isProcessing}
                />
            </div>
            {pdfUrlInput && processingSource === 'url' && <p className="text-sm text-muted-foreground mt-1">Processing URL: <span className="font-medium text-foreground break-all">{pdfUrlInput}</span></p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ocr-engine" className="text-base">Choose OCR Engine</Label>
              <Select value={selectedEngine} onValueChange={(value) => setSelectedEngine(value as SelectableEngineOption)} disabled={isProcessing}>
                <SelectTrigger id="ocr-engine" className="w-full">
                  <SelectValue placeholder="Select an OCR engine" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Tesseract">Tesseract (Client-side, improved)</SelectItem>
                  <SelectItem value="Google Cloud Vision">Google Cloud Vision (Direct API - Placeholder)</SelectItem>
                  <SelectItem value="Transkribus">Transkribus (Direct API - Placeholder)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Tesseract runs in your browser. Others are placeholders for server-side API integration.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ocr-language" className="text-base">OCR Language</Label>
              <Select value={selectedOcrLanguage} onValueChange={(value) => setSelectedOcrLanguage(value)} disabled={isProcessing}>
                <SelectTrigger id="ocr-language" className="w-full">
                  <Languages className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {ocrLanguages.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
               <p className="text-xs text-muted-foreground">
                Primarily affects Tesseract. Other engines may have own language settings via API.
               </p>
            </div>
          </div>


          <Button
            onClick={handleProcessPdf}
            disabled={!canProcess || isProcessing}
            className="w-full text-base py-3 bg-primary hover:bg-primary/90"
            size="lg"
          >
            {isProcessing ? 'Processing...' : 'Process PDF'}
            {!isProcessing && <Download className="ml-2 h-5 w-5" />}
          </Button>

          {isProcessing && (
            <div className="mt-6">
              <LoadingIndicator message={progressMessage} progress={overallProgress} />
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-destructive/10 border border-destructive/30 rounded-md text-destructive flex items-start">
              <AlertCircle className="mr-2 h-5 w-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {processedText && !isProcessing && (
            <div className="mt-6 space-y-4">
              <h3 className="text-xl font-semibold text-center text-primary">Extracted Text ({selectedEngine} - {ocrLanguages.find(l => l.value === selectedOcrLanguage)?.label || selectedOcrLanguage})</h3>
              <Textarea
                value={processedText}
                readOnly
                rows={15}
                className="w-full text-sm bg-muted/50 border-input"
                aria-label="Extracted OCR text"
              />
              <Button
                onClick={handleDownloadText}
                className="w-full text-base py-3 bg-accent hover:bg-accent/90"
                size="lg"
              >
                Download Text File
                <Download className="ml-2 h-5 w-5" />
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="text-center text-xs text-muted-foreground pt-6">
          <p>Wikisource OCR Tool &copy; {new Date().getFullYear()}</p>
        </CardFooter>
      </Card>
    </div>
  );
}

    

    