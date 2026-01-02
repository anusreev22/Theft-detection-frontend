import { useState, useCallback } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

export default function VideoUpload({ onUploadComplete }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [threshold, setThreshold] = useState(0.6);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('video/')) {
      setFile(droppedFile);
    } else {
      alert('Please upload a valid video file');
    }
  }, []);

  const handleFileSelect = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  }, []);

  const handleUpload = async () => {
    if (!file) return;

    console.log('[UPLOAD] Starting upload...');
    console.log('[UPLOAD] File:', file.name, 'Size:', file.size, 'Type:', file.type);
    console.log('[UPLOAD] Threshold:', threshold);
    console.log('[UPLOAD] API URL:', `${API_URL}/api/upload`);

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('threshold', threshold);

      console.log('[UPLOAD] Sending request...');
      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('[UPLOAD] Success! Job ID:', response.data.job_id);
      console.log('[UPLOAD] Response:', response.data);
      onUploadComplete(response.data.job_id);
    } catch (error) {
      console.error('[UPLOAD] ERROR:', error);
      console.error('[UPLOAD] Error details:', error.response?.data);
      console.error('[UPLOAD] Error status:', error.response?.status);
      alert(`Failed to upload video: ${error.response?.data?.detail || error.message}`);
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700 p-8">
        {/* Upload Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
            isDragging
              ? 'border-blue-500 bg-blue-500/10 scale-105'
              : 'border-slate-600 hover:border-slate-500 hover:bg-slate-700/30'
          }`}
        >
          <input
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            className="hidden"
            id="video-upload"
          />

          {!file ? (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Drop your surveillance video here
                </h3>
                <p className="text-slate-400 mb-4">
                  or click to browse from your computer
                </p>
                <label
                  htmlFor="video-upload"
                  className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg cursor-pointer transition-all transform hover:scale-105"
                >
                  Select Video
                </label>
              </div>
              <p className="text-xs text-slate-500">
                Supported formats: MP4, AVI, MOV • Max size: 500MB
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-3">
                <div className="w-16 h-16 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-white font-semibold">{file.name}</p>
                  <p className="text-sm text-slate-400">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <button
                onClick={() => setFile(null)}
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                Remove file
              </button>
            </div>
          )}
        </div>

        {/* Detection Settings */}
        {file && (
          <div className="mt-6 space-y-4">
            <div className="bg-slate-700/30 rounded-lg p-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Detection Threshold: {threshold.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.3"
                max="0.9"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>More Sensitive (0.3)</span>
                <span>Balanced (0.6)</span>
                <span>Less Sensitive (0.9)</span>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="w-full py-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold rounded-lg transition-all transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Start Detection</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Info Cards */}
        {/* <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="bg-slate-700/30 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-blue-400">88%</div>
            <div className="text-xs text-slate-400 mt-1">Accuracy</div>
          </div>
          <div className="bg-slate-700/30 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-400">Fast</div>
            <div className="text-xs text-slate-400 mt-1">Processing</div>
          </div>
          <div className="bg-slate-700/30 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-purple-400">AI</div>
            <div className="text-xs text-slate-400 mt-1">Powered</div>
          </div>
        </div> */}
      </div>
    </div>
  );
}
