import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

// Helper to extract detail from progress message
function getStepDetail(message, keyword) {
  if (!message || !message.includes(keyword)) return '';
  
  // Extract numbers like "5/100" or percentages
  const match = message.match(/(\d+\/\d+|\d+%)/);
  return match ? match[1] : '';
}

export default function ProcessingStatus({ jobId, onComplete }) {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!jobId) return;

    const checkStatus = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/status/${jobId}`);
        const statusData = response.data;
        
        console.log('[STATUS] Job:', jobId, 'Status:', statusData.status, 'Progress:', statusData.progress);
        setStatus(statusData);

        if (statusData.status === 'completed') {
          console.log('[STATUS] Processing completed! Fetching results...');
          // Fetch full results
          const resultsResponse = await axios.get(`${API_URL}/api/results/${jobId}`);
          console.log('[STATUS] Results received:', resultsResponse.data);
          onComplete(resultsResponse.data);
        } else if (statusData.status === 'failed') {
          console.error('[STATUS] Processing failed:', statusData.error);
          setError(statusData.error || 'Processing failed');
        }
      } catch (err) {
        console.error('[STATUS] Error checking status:', err);
        console.error('[STATUS] Error details:', err.response?.data);
        setError('Failed to fetch processing status');
      }
    };

    // Initial check
    checkStatus();

    // Poll every 2 seconds
    const interval = setInterval(checkStatus, 2000);

    return () => clearInterval(interval);
  }, [jobId, onComplete]);

  const getStatusColor = () => {
    if (!status) return 'blue';
    switch (status.status) {
      case 'completed': return 'green';
      case 'failed': return 'red';
      case 'processing': return 'blue';
      default: return 'yellow';
    }
  };

  const getStatusIcon = () => {
    if (!status) return null;
    
    const color = getStatusColor();
    const colorClasses = {
      blue: 'text-blue-500',
      green: 'text-green-500',
      red: 'text-red-500',
      yellow: 'text-yellow-500'
    };

    if (status.status === 'completed') {
      return (
        <svg className={`w-16 h-16 ${colorClasses[color]}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }

    if (status.status === 'failed') {
      return (
        <svg className={`w-16 h-16 ${colorClasses[color]}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }

    return (
      <div className="relative">
        <svg className={`w-16 h-16 ${colorClasses[color]} animate-spin`} fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  };

  const progress = status?.progress || 0;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700 p-8">
        {/* Status Icon */}
        <div className="flex justify-center mb-6">
          {getStatusIcon()}
        </div>

        {/* Status Title */}
        <h2 className="text-2xl font-bold text-white text-center mb-2">
          {status?.status === 'completed' ? 'Detection Complete!' :
           status?.status === 'failed' ? 'Processing Failed' :
           'Analyzing Video...'}
        </h2>

        {/* Status Message */}
        <p className="text-slate-300 text-center mb-4 text-lg font-medium">
          {error || status?.message || 'Initializing...'}
        </p>
        
        {/* Sub-message for detailed progress */}
        {status?.status === 'processing' && status?.message && (
          <p className="text-slate-500 text-center mb-8 text-sm">
            This may take a few minutes depending on video length
          </p>
        )}

        {/* Progress Bar */}
        {status?.status !== 'completed' && status?.status !== 'failed' && (
          <div className="space-y-4">
            <div className="relative w-full h-4 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
            <div className="text-center text-sm text-slate-400">
              {progress}% Complete
            </div>
          </div>
        )}

        {/* Processing Steps Animation */}
        {status?.status === 'processing' && (
          <div className="mt-8 space-y-3">
            <ProcessingStep 
              label="Splitting video into clips" 
              active={progress >= 15 && progress < 30}
              completed={progress >= 30}
              detail={progress >= 15 && progress < 30 ? getStepDetail(status.message, 'Split') : ''}
            />
            <ProcessingStep 
              label="Loading AI model" 
              active={progress >= 30 && progress < 40}
              completed={progress >= 40}
            />
            <ProcessingStep 
              label="Analyzing video clips with AI" 
              active={progress >= 40 && progress < 70}
              completed={progress >= 70}
              detail={progress >= 40 && progress < 70 ? getStepDetail(status.message, 'Analyzing') : ''}
            />
            <ProcessingStep 
              label="Detecting suspicious activity" 
              active={progress >= 70 && progress < 80}
              completed={progress >= 80}
            />
            <ProcessingStep 
              label="Extracting event clips" 
              active={progress >= 80 && progress < 95}
              completed={progress >= 95}
            />
            <ProcessingStep 
              label="Finalizing results" 
              active={progress >= 95 && progress < 100}
              completed={progress >= 100}
            />
          </div>
        )}

        {/* Job Info */}
        {status && (
          <div className="mt-8 p-4 bg-slate-700/30 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400">Job ID:</span>
                <span className="text-white ml-2 font-mono text-xs">{jobId.slice(0, 8)}...</span>
              </div>
              <div>
                <span className="text-slate-400">Status:</span>
                <span className={`ml-2 font-semibold capitalize ${
                  status.status === 'completed' ? 'text-green-400' :
                  status.status === 'failed' ? 'text-red-400' :
                  'text-blue-400'
                }`}>
                  {status.status}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ProcessingStep({ label, active, completed, detail }) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg transition-all ${
      active ? 'bg-slate-700/50 border border-blue-500/30' : 'bg-slate-800/30'
    }`}>
      <div className="flex items-center space-x-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
          completed ? 'bg-green-500' :
          active ? 'bg-blue-500 animate-pulse' :
          'bg-slate-600'
        }`}>
          {completed ? (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <div className={`w-2 h-2 rounded-full ${active ? 'bg-white' : 'bg-slate-400'}`}></div>
          )}
        </div>
        <span className={`text-sm ${
          completed ? 'text-green-400' :
          active ? 'text-white font-medium' :
          'text-slate-500'
        }`}>
          {label}
        </span>
      </div>
      {detail && (
        <span className="text-xs text-blue-300 font-mono">{detail}</span>
      )}
    </div>
  );
}
