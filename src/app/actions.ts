
'use server';

// Note: Tesseract is no longer imported or used in this server action
// as Tesseract.js processing has been moved to the client-side.

export type OcrEngineType = 'Google Cloud Vision' | 'Tesseract' | 'Transkribus';

interface ProcessPageImageActionInput {
  pageNumber: number;
  imageDataUri: string; 
  engineName: OcrEngineType;
}

interface ProcessPageImageActionOutput {
  pageNumber: number;
  ocrText: string;
  engineNameUsed: OcrEngineType;
}

export async function processPageImageAction(input: ProcessPageImageActionInput): Promise<ProcessPageImageActionOutput> {
  const { pageNumber, imageDataUri, engineName } = input;
  let extractedPageText = '';

  console.log(`Processing page ${pageNumber} with ${engineName} (Server Action)`);

  try {
    switch (engineName) {
      // Tesseract case is removed as it's now handled client-side in page.tsx
      // If this action is called with 'Tesseract', it will fall to the default case.

      case 'Google Cloud Vision':
        console.warn(`Google Cloud Vision selected for page ${pageNumber}. Direct API integration required.`);
        // This is a placeholder. Actual API call would be asynchronous.
        extractedPageText = `[Google Cloud Vision selected for page ${pageNumber}. Direct API integration required. Please configure your API key and implement the API call in src/app/actions.ts. This is a placeholder.]`;
        break;
      case 'Transkribus':
        console.warn(`Transkribus selected for page ${pageNumber}. Direct API integration required.`);
        // This is a placeholder. Actual API call would be asynchronous.
        extractedPageText = `[Transkribus selected for page ${pageNumber}. Direct API integration required. Please configure API credentials and implement the API call in src/app/actions.ts. This is a placeholder.]`;
        break;
      default:
        console.error(`Unsupported OCR engine in Server Action: ${engineName} for page ${pageNumber}. Tesseract should be handled client-side.`);
        throw new Error(`Unsupported OCR engine in Server Action: ${engineName}. Tesseract is processed client-side.`);
    }

    return {
      pageNumber: pageNumber,
      ocrText: `--- Page ${pageNumber} (Processed by ${engineName} - Server) ---\n${extractedPageText}\n--- End of Page ${pageNumber} ---\n\n`,
      engineNameUsed: engineName,
    };
  } catch (error: any) {
    console.error(`Error processing page ${pageNumber} with ${engineName} in Server Action:`, error);
    let errorMessage = `Failed to process page ${pageNumber} with ${engineName} (Server Action).`;
    if (error.message) {
      errorMessage += ` Details: ${error.message}`;
    }
    
    throw new Error(errorMessage);
  }
}
