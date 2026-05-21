# Research: File to PDF Conversion

## Overview
This document outlines the recommended tools and libraries for converting various file formats to PDF on a Linux server.

## 1. Office Documents (DOCX, XLSX, PPTX)
**Recommended Tool:** LibreOffice (Headless Mode)

- **Pros:** High fidelity, supports almost all office formats, widely used in production.
- **Cons:** Large dependency, requires a system-level installation.
- **Command:**
  ```bash
  libreoffice --headless --convert-to pdf --outdir /path/to/output /path/to/input_file
  ```
- **Python Implementation:**
  ```python
  import subprocess
  def convert_office_to_pdf(input_path, output_dir):
      subprocess.run([
          "libreoffice", "--headless", "--convert-to", "pdf",
          "--outdir", output_dir, input_path
      ], check=True)
  ```
- **System Requirements:** `libreoffice-writer`, `libreoffice-calc`, `libreoffice-impress`.

## 2. Images (JPG, PNG)
**Recommended Tool:** `img2pdf`

- **Pros:** Lossless conversion (just wraps image in PDF), extremely fast.
- **Cons:** Only supports images.
- **Python Implementation:**
  ```python
  import img2pdf
  def convert_image_to_pdf(input_path, output_path):
      with open(output_path, "wb") as f:
          f.write(img2pdf.convert(input_path))
  ```

## 3. Text Files (TXT)
**Recommended Tool:** `fpdf2`

- **Pros:** Lightweight, easy to handle fonts and layouts.
- **Cons:** Basic compared to ReportLab.
- **Python Implementation:**
  ```python
  from fpdf import FPDF
  def convert_txt_to_pdf(input_path, output_path):
      pdf = FPDF()
      pdf.add_page()
      pdf.set_font("Arial", size=12)
      with open(input_path, "r") as f:
          for line in f:
              pdf.multi_cell(0, 10, txt=line)
      pdf.output(output_path)
  ```

## 4. Summary Table

| Format | Recommended Tool | Method |
|--------|------------------|--------|
| DOCX   | LibreOffice      | CLI (subprocess) |
| XLSX   | LibreOffice      | CLI (subprocess) |
| PPTX   | LibreOffice      | CLI (subprocess) |
| JPG    | img2pdf          | Python Library |
| PNG    | img2pdf          | Python Library |
| TXT    | fpdf2            | Python Library |
