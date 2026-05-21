import React from 'react';
import { FileText, CheckCircle, AlertCircle, Loader2, Download, X } from 'lucide-react';

export type FileStatus = 'queued' | 'converting' | 'completed' | 'error';

interface FileItemProps {
  id: string;
  name: string;
  size: number;
  status: FileStatus;
  progress: number;
  error?: string;
  onRemove: (id: string) => void;
  onDownload: (id: string) => void;
}

const FileItem: React.FC<FileItemProps> = ({
  id,
  name,
  size,
  status,
  progress,
  error,
  onRemove,
  onDownload,
}) => {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white border rounded-lg p-4 mb-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-3">
          <FileText className="h-8 w-8 text-blue-500" />
          <div>
            <p className="font-medium text-gray-900 truncate max-w-xs">{name}</p>
            <p className="text-sm text-gray-500">{formatSize(size)}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {status === 'completed' && (
            <button
              onClick={() => onDownload(id)}
              className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
          )}
          <button
            onClick={() => onRemove(id)}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                status === 'error' ? 'bg-red-500' : 'bg-blue-500'
              }`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        <div className="w-24 text-right">
          {status === 'queued' && (
            <span className="text-sm text-gray-500">Queued</span>
          )}
          {status === 'converting' && (
            <div className="flex items-center justify-end text-sm text-blue-600">
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
              <span>{progress}%</span>
            </div>
          )}
          {status === 'completed' && (
            <div className="flex items-center justify-end text-sm text-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              <span>Completed</span>
            </div>
          )}
          {status === 'error' && (
            <div className="flex items-center justify-end text-sm text-red-600">
              <AlertCircle className="h-3 w-3 mr-1" />
              <span>Error</span>
            </div>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
};

export default FileItem;
