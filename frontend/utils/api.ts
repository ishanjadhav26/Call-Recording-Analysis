export interface AudioSegment {
  start: number;
  end: number;
  text: string;
}

export interface AnalysisResponse {
  filename: string;
  file_size: number;
  transcript: string;
  segments: AudioSegment[];
  summary: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  keywords: string[];
  insights: string[];
}

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Uploads an audio file to the FastAPI backend with progress tracking
 */
export function uploadAudioFile(
  file: File,
  onProgress: (progress: number) => void
): Promise<AnalysisResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    // Track upload progress
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        const percentage = Math.round((event.loaded / event.total) * 100);
        // Cap upload progress at 99% until backend processing resolves
        onProgress(Math.min(percentage, 99));
      }
    });

    // Handle response
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response: AnalysisResponse = JSON.parse(xhr.responseText);
          onProgress(100);
          resolve(response);
        } catch (error) {
          reject(new Error('Failed to parse response from server.'));
        }
      } else {
        try {
          const errorResponse = JSON.parse(xhr.responseText);
          reject(new Error(errorResponse.detail || 'An error occurred during audio processing.'));
        } catch {
          reject(new Error(`Server error: ${xhr.status} ${xhr.statusText}`));
        }
      }
    });

    // Handle network errors
    xhr.addEventListener('error', () => {
      reject(new Error('Network connection error. Please ensure the backend server is running.'));
    });

    // Send request
    xhr.open('POST', `${BACKEND_URL}/upload`);
    xhr.send(formData);
  });
}
