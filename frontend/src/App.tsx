import React, { useState, useCallback } from 'react';
import { Upload, FileText, Download, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { uploadFile, getStatus, getDownloadUrl } from './api';

interface FileStatus {
  id: string;
  taskId?: string;
  name: string;
  size: number;
  status: 'queued' | 'converting' | 'completed' | 'error';
  progress: number;
  pdfUrl?: string;
}

const App: React.FC = () => {
  const [files, setFiles] = useState<FileStatus[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const startPolling = async (taskId: string, fileId: string) => {
    const poll = async () => {
      try {
        const statusData = await getStatus(taskId);
        
        // Map backend status to frontend status
        let mappedStatus: FileStatus['status'] = 'converting';
        if (statusData.status === 'queued') mappedStatus = 'queued';
        if (statusData.status === 'processing') mappedStatus = 'converting';
        if (statusData.status === 'completed') mappedStatus = 'completed';
        if (statusData.status === 'failed') mappedStatus = 'error';

        setFiles(prev => prev.map(f => {
          if (f.id === fileId) {
            return { 
              ...f, 
              status: mappedStatus, 
              progress: statusData.progress, 
              pdfUrl: statusData.status === 'completed' ? getDownloadUrl(taskId) : undefined 
            };
          }
          return f;
        }));

        if (statusData.status === 'processing' || statusData.status === 'queued') {
          setTimeout(poll, 2000);
        }
      } catch (error) {
        console.error('Polling error:', error);
        setFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error' } : f));
      }
    };
    poll();
  };

  const handleFiles = async (incomingFiles: FileList | null) => {
    if (!incomingFiles) return;

    const newFiles: FileStatus[] = Array.from(incomingFiles).map(file => ({
      id: Math.random().toString(36).substring(7),
      name: file.name,
      size: file.size,
      status: 'queued',
      progress: 0,
    }));

    setFiles(prev => [...prev, ...newFiles]);

    // Process each file
    for (let i = 0; i < incomingFiles.length; i++) {
      const file = incomingFiles[i];
      const localFile = newFiles[i];
      
      try {
        const response = await uploadFile(file);
        if (response.task_id) {
          setFiles(prev => prev.map(f => f.id === localFile.id ? { ...f, taskId: response.task_id } : f));
          startPolling(response.task_id, localFile.id);
        }
      } catch (error) {
        console.error('Upload error:', error);
        setFiles(prev => prev.map(f => f.id === localFile.id ? { ...f, status: 'error' } : f));
      }
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
            File to PDF Converter
          </h1>
          <p className="text-lg text-gray-600">
            Convert your documents to high-quality PDF files instantly.
          </p>
        </div>

        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`
            relative border-2 border-dashed rounded-xl p-12 text-center transition-all
            ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}
          `}
        >
          <input
            type="file"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center">
            <div className="p-4 bg-blue-100 rounded-full mb-4 text-blue-600">
              <Upload size={32} />
            </div>
            <p className="text-xl font-medium text-gray-700 mb-1">
              Drag & Drop files here
            </p>
            <p className="text-sm text-gray-500">
              or click to select files
            </p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="mt-12 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">
                Selected Files
              </h2>
              <button
                onClick={() => setFiles([])}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Clear All
              </button>
            </div>
            
            <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
              <ul className="divide-y divide-gray-200">
                {files.map((file) => (
                  <li key={file.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-gray-100 rounded text-gray-500">
                        <FileText size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {file.name}
                          </p>
                          <span className="text-xs text-gray-500">
                            {formatSize(file.size)}
                          </span>
                        </div>
                        
                        {(file.status === 'converting' || file.progress > 0) && file.status !== 'completed' && (
                          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                            <div 
                              className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                              style={{ width: `${file.progress}%` }}
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center">
                            {file.status === 'queued' && (
                              <span className="text-xs text-gray-400 flex items-center">
                                <Loader2 size={12} className="animate-spin mr-1" /> Queued
                              </span>
                            )}
                            {file.status === 'converting' && (
                              <span className="text-xs text-blue-600 font-medium flex items-center">
                                <Loader2 size={12} className="animate-spin mr-1" /> Converting... {Math.round(file.progress)}%
                              </span>
                            )}
                            {file.status === 'completed' && (
                              <span className="text-xs text-green-600 font-medium flex items-center">
                                <CheckCircle size={12} className="mr-1" /> Completed
                              </span>
                            )}
                            {file.status === 'error' && (
                              <span className="text-xs text-red-600 font-medium flex items-center">
                                <AlertCircle size={12} className="mr-1" /> Error
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            {file.status === 'completed' && (
                              <a
                                href={file.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                className="text-blue-600 hover:text-blue-700 text-xs font-semibold flex items-center"
                              >
                                <Download size={14} className="mr-1" /> Download PDF
                              </a>
                            )}
                            <button
                              onClick={() => removeFile(file.id)}
                              className="text-gray-400 hover:text-gray-500 transition-colors"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
