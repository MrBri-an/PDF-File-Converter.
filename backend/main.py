from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import uuid
import shutil
from converter import convert_to_pdf

app = FastAPI()

# Disable host-header allowlist and enable CORS for frontend interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"

for d in [UPLOAD_DIR, OUTPUT_DIR]:
    if not os.path.exists(d):
        os.makedirs(d, exist_ok=True)

# In-memory task tracking
tasks = {}

@app.get("/ping")
async def ping():
    return {"status": "ok", "message": "pong"}

def run_conversion(task_id: str, input_path: str):
    tasks[task_id] = {"status": "processing", "progress": 50}
    try:
        output_path = convert_to_pdf(input_path, OUTPUT_DIR)
        tasks[task_id] = {
            "status": "completed", 
            "progress": 100, 
            "output_file": os.path.basename(output_path)
        }
    except Exception as e:
        tasks[task_id] = {"status": "failed", "progress": 0, "error": str(e)}
    finally:
        # Optionally remove input file after conversion
        if os.path.exists(input_path):
            os.remove(input_path)

@app.post("/api/upload")
async def upload_file(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    task_id = str(uuid.uuid4())
    file_ext = os.path.splitext(file.filename)[1]
    # Keep original extension for LibreOffice to know how to handle it
    input_path = os.path.join(UPLOAD_DIR, f"{task_id}{file_ext}")
    
    with open(input_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    tasks[task_id] = {"status": "queued", "progress": 0}
    background_tasks.add_task(run_conversion, task_id, input_path)
    
    return {"task_id": task_id}

@app.get("/api/status/{task_id}")
async def get_status(task_id: str):
    if task_id not in tasks:
        raise HTTPException(status_code=404, detail="Task not found")
    return tasks[task_id]

@app.get("/api/download/{task_id}")
async def download_file(task_id: str):
    if task_id not in tasks:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = tasks[task_id]
    if task["status"] != "completed":
        raise HTTPException(status_code=400, detail="Conversion not completed")
    
    file_path = os.path.join(OUTPUT_DIR, task["output_file"])
    if not os.path.exists(file_path):
         raise HTTPException(status_code=404, detail="File not found on disk")
         
    return FileResponse(file_path, media_type='application/pdf', filename=task["output_file"])

if __name__ == "__main__":
    import uvicorn
    # Bind to 0.0.0.0 to expose service
    uvicorn.run(app, host="0.0.0.0", port=8000)
