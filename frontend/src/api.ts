import axios from 'axios';

const API_BASE_URL = '/api';

export interface UploadResponse {
  task_id: string;
}

export interface StatusResponse {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  output_file?: string;
  error?: string;
}

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const uploadFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload', formData);
  return response.data;
};

export const getStatus = async (taskId: string): Promise<StatusResponse> => {
  const response = await api.get(`/status/${taskId}`);
  return response.data;
};

export const getDownloadUrl = (taskId: string): string => {
  return `${API_BASE_URL}/download/${taskId}`;
};

export default api;
