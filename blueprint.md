# **App Name**: Wikisource OCR

## Core Features:

- PDF Upload: Upload a PDF document.
- Loading Screen: Display a loading screen to indicate processing of the PDF after it is uploaded and processed by the engine(s).
- OCR Processing: Process the uploaded PDF: split into individual pages, send each page to a selected OCR engine (Google Cloud Vision, Tesseract, or Transkribus) via API, and extract text.
- OCR Engine Selection: Allow the user to choose the OCR engine to use.
- Text File Generation: Combine the OCRed text from all pages into a single downloadable text file with each page number highlighted that are converted.
- Text File Download: Allow users to download the final converted document in TXT format.

## Style Guidelines:

- Primary color: Soft blue (#79BAEC) to evoke trust and clarity.
- Background color: Very light blue (#EBF4FA), near-white, providing a clean backdrop.
- Accent color: Muted purple (#9FA4ED) for interactive elements and highlights.
- Body and headline font: 'PT Sans', a humanist sans-serif.
- Clear and simple layout, focusing on ease of use. Prominent upload button and status indicators.
- Simple, flat icons for file upload and download actions.
- Subtle loading animations during PDF processing to indicate progress.