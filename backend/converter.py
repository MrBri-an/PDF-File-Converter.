import subprocess
import os
import img2pdf
from fpdf import FPDF

def convert_office_to_pdf(input_path: str, output_dir: str) -> str:
    """
    Converts office documents (DOCX, XLSX, PPTX) to PDF using LibreOffice headless.
    """
    try:
        subprocess.run([
            "libreoffice", "--headless", "--convert-to", "pdf",
            "--outdir", output_dir, input_path
        ], check=True, capture_output=True)
        
        # LibreOffice names the output file same as input but with .pdf extension
        filename = os.path.basename(input_path)
        name_without_ext = os.path.splitext(filename)[0]
        output_path = os.path.join(output_dir, f"{name_without_ext}.pdf")
        
        if os.path.exists(output_path):
            return output_path
        else:
            raise FileNotFoundError(f"LibreOffice conversion failed: {output_path} not found.")
            
    except subprocess.CalledProcessError as e:
        print(f"Error during LibreOffice conversion: {e.stderr.decode()}")
        raise e

def convert_image_to_pdf(input_path: str, output_path: str) -> str:
    """
    Converts images (JPG, PNG) to PDF using img2pdf.
    """
    try:
        with open(output_path, "wb") as f:
            f.write(img2pdf.convert(input_path))
        return output_path
    except Exception as e:
        print(f"Error during image conversion: {e}")
        raise e

def convert_txt_to_pdf(input_path: str, output_path: str) -> str:
    """
    Converts text files (TXT) to PDF using fpdf2.
    """
    try:
        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", size=12)
        with open(input_path, "r", encoding="utf-8", errors="replace") as f:
            for line in f:
                pdf.multi_cell(0, 10, txt=line)
        pdf.output(output_path)
        return output_path
    except Exception as e:
        print(f"Error during text conversion: {e}")
        raise e

def convert_to_pdf(input_path: str, output_dir: str) -> str:
    """
    General conversion function that dispatches to the correct converter based on file extension.
    """
    ext = os.path.splitext(input_path)[1].lower()
    filename = os.path.basename(input_path)
    name_without_ext = os.path.splitext(filename)[0]
    output_path = os.path.join(output_dir, f"{name_without_ext}.pdf")

    if ext in ['.docx', '.xlsx', '.pptx', '.doc', '.xls', '.ppt']:
        return convert_office_to_pdf(input_path, output_dir)
    elif ext in ['.jpg', '.jpeg', '.png']:
        return convert_image_to_pdf(input_path, output_path)
    elif ext == '.txt':
        return convert_txt_to_pdf(input_path, output_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}")
