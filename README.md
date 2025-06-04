# Wikisource OCR Tool

This is a Next.js application for uploading PDF documents (or providing a URL to a PDF), performing Optical Character Recognition (OCR) to extract text, and allowing the user to download the extracted text.

## Features

- PDF processing (from file upload or URL).
- Client-side OCR using Tesseract.js.
- Placeholder integration points for Google Cloud Vision and Transkribus APIs.
- UI built with Next.js, React, ShadCN UI components, and Tailwind CSS.

## Running Locally

To run this application on your local machine, follow these steps:

**Prerequisites:**

- **Node.js:** Ensure you have Node.js installed (LTS version recommended). You can download it from [nodejs.org](https://nodejs.org/). Node.js comes with npm (Node Package Manager).
- **Git:** (Recommended for cloning the repository) Install Git from [git-scm.com](https://git-scm.com/).

**Steps:**

1.  **Clone the Repository (or Download the Code):**
    ```bash
    git clone <repository_url>
    cd <project_folder_name>
    ```
    If you received the code as a zip file, unzip it and navigate into the project folder using your terminal.

2.  **Install Dependencies:**
    This command installs all the necessary libraries listed in `package.json`.
    ```bash
    npm install
    ```
    (Or `yarn install` if you use Yarn)

3.  **Run the Development Server:**
    This starts the application on a local development server.
    ```bash
    npm run dev
    ```
    The application will typically be available at `http://localhost:9002` (the port may vary if 9002 is in use). Check your terminal output for the exact URL.

**OCR Engine Notes for Local Testing:**

*   **Tesseract:** The "Tesseract" option uses `Tesseract.js`, which runs OCR directly in your web browser. No separate Tesseract installation is needed on your machine. `Tesseract.js` will download its necessary language files and worker scripts from a CDN the first time it's used.
*   **Google Cloud Vision & Transkribus:** These options currently show placeholder messages in the app. To make them functional, you would need to:
    1.  Sign up for these respective services.
    2.  Obtain API keys/credentials.
    3.  Modify the `src/app/actions.ts` file to implement the API calls using your credentials. This is an advanced step for extending the application.

**Environment Variables:**

*   The `.env` file in the project is currently empty.
*   No specific environment variables are required to run the application with its current features (including client-side Tesseract OCR).
*   If you choose to implement Google Cloud Vision or Transkribus APIs, you would typically store your API keys in the `.env` file for security and load them in the server actions.

## Project Structure

-   `src/app/page.tsx`: The main page component with the UI and client-side logic for PDF processing and Tesseract OCR.
-   `src/app/actions.ts`: Server actions, currently containing placeholder logic for Google Cloud Vision and Transkribus.
-   `src/components/`: Reusable UI components (many from ShadCN).
-   `public/`: Static assets.
-   `next.config.ts`: Next.js configuration.
-   `tailwind.config.ts`: Tailwind CSS configuration.
-   `package.json`: Project dependencies and scripts.

## Previously Used AI Features (Currently Disabled)

This project previously explored using Genkit for AI-driven OCR and image quality improvement. This functionality has been disabled in favor of direct Tesseract.js client-side processing and placeholder API integrations for other engines. Files related to Genkit (`src/ai/`) are still present but not actively used for the core OCR functionality.
