# UI Design: File-to-PDF Converter

## Overview
A modern, clean, and responsive web interface for converting various file formats to PDF. Built with Tailwind CSS for styling and React (proposed) for functionality.

## Core Components

### 1. Header
- Title: "File to PDF Converter"
- Subtitle: "Convert your documents to high-quality PDF files instantly."

### 2. Upload Zone
- **Visuals**: A large, dashed-border box that changes color on drag-over.
- **Interaction**: 
    - Click to open file picker.
    - Drag and drop files directly.
- **Accepted Formats**: `.docx`, `.doc`, `.txt`, `.jpg`, `.png`, etc. (to be refined with backend).

### 3. File List & Progress
- Displays each file in a list format.
- **Status Indicators**:
    - `Queued`: File is uploaded and waiting for processing.
    - `Converting`: Progress bar active.
    - `Completed`: Green checkmark and download button.
    - `Error`: Red error message and retry button.
- **Progress Bar**: Animates from 0 to 100% based on backend feedback.

### 4. Actions
- **Download Button**: Prominent button for completed conversions.
- **Clear All**: Option to remove all files from the list.

## Design Mockup (Conceptual)

```
+-------------------------------------------------------+
|                File to PDF Converter                  |
|      Convert your documents to high-quality PDF        |
+-------------------------------------------------------+
|                                                       |
|   +-----------------------------------------------+   |
|   |                                               |   |
|   |         Drag & Drop files here                |   |
|   |                   or                          |   |
|   |             [ Select Files ]                  |   |
|   |                                               |   |
|   +-----------------------------------------------+   |
|                                                       |
|   Selected Files:                                     |
|   +-----------------------------------------------+   |
|   | [Doc Icon] report.docx (1.2 MB)  [Converting] |   |
|   | [====================>           ] 65%        |   |
|   +-----------------------------------------------+   |
|   | [Img Icon] photo.jpg (2.5 MB)    [Completed]  |   |
|   | [ Download PDF ] [ Remove ]                   |   |
|   +-----------------------------------------------+   |
|                                                       |
+-------------------------------------------------------+
```

## Proposed Technical Stack
- **Framework**: React.js (or Vite + Vanilla JS if preferred for lightness)
- **Styling**: Tailwind CSS
- **Icons**: Lucide-React or Heroicons
- **API Integration**: Axios or Fetch API

## Integration with Backend
Expected Endpoints:
1. `POST /api/upload`: Upload file, returns `task_id`.
2. `GET /api/status/{task_id}`: Returns status (`queued`, `processing`, `completed`, `failed`) and progress percentage.
3. `GET /api/download/{task_id}`: Returns the generated PDF file.
