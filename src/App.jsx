import { useState, useCallback } from 'react';
import VideoUpload from './components/VideoUpload';
import ProcessingStatus from './components/ProcessingStatus';
import ResultsDisplay from './components/ResultsDisplay';

export default function App() {
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);
  const [results, setResults] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUploadComplete = useCallback((uploadJobId) => {
    setJobId(uploadJobId);
    setIsProcessing(true);
    setResults(null);
  }, []);

  const handleProcessingComplete = useCallback((finalResults) => {
    setResults(finalResults);
    setIsProcessing(false);
  }, []);

  const handleReset = useCallback(() => {
    setJobId(null);
    setStatus(null);
    setResults(null);
    setIsProcessing(false);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Shoplifting Detection System</h1>
                <p className="text-sm text-slate-400">AI-Powered Surveillance Analysis</p>
              </div>
            </div>
            {results && (
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span>New Analysis</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!jobId && !results && (
          <VideoUpload onUploadComplete={handleUploadComplete} />
        )}

        {isProcessing && jobId && (
          <ProcessingStatus 
            jobId={jobId} 
            onComplete={handleProcessingComplete}
          />
        )}

        {results && !isProcessing && (
          <ResultsDisplay results={results} onReset={handleReset} />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-slate-500 text-sm">
        {/* <p>Powered by SlowFast AI Model | Accuracy: 88%</p> */}
      </footer>
    </div>
  );
}