import { useState } from 'react';

const API_URL = 'http://localhost:8000';

export default function ResultsDisplay({ results, onReset }) {
  const [selectedEvent, setSelectedEvent] = useState(null);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRiskLevel = (score) => {
    if (score >= 0.8) return { label: 'HIGH', color: 'red' };
    if (score >= 0.6) return { label: 'MEDIUM', color: 'orange' };
    return { label: 'LOW', color: 'yellow' };
  };

  const getRiskColor = (color) => {
    const colors = {
      red: 'bg-red-500/20 text-red-400 border-red-500/50',
      orange: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
      yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
    };
    return colors[color] || colors.yellow;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Summary Card */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Detection Results</h2>
            <p className="text-slate-400">Analysis complete for: <span className="text-white font-semibold">{results.video}</span></p>
          </div>
          <div className={`px-6 py-3 rounded-xl border-2 ${
            results.total_events > 0 
              ? 'bg-red-500/20 border-red-500/50' 
              : 'bg-green-500/20 border-green-500/50'
          }`}>
            <div className="text-center">
              <div className="text-4xl font-bold text-white">{results.total_events}</div>
              <div className="text-sm text-slate-300 mt-1">
                Suspicious {results.total_events === 1 ? 'Event' : 'Events'}
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        {results.total_events > 0 && (
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="bg-slate-700/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-400">
                {results.events.reduce((sum, e) => sum + e.duration, 0)}s
              </div>
              <div className="text-xs text-slate-400 mt-1">Total Duration</div>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-400">
                {Math.round(results.events.reduce((sum, e) => sum + e.avg_score, 0) / results.events.length * 100)}%
              </div>
              <div className="text-xs text-slate-400 mt-1">Avg Confidence</div>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-orange-400">
                {results.events.filter(e => e.avg_score >= 0.8).length}
              </div>
              <div className="text-xs text-slate-400 mt-1">High Risk</div>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-400">
                {Math.max(...results.events.map(e => e.duration))}s
              </div>
              <div className="text-xs text-slate-400 mt-1">Longest Event</div>
            </div>
          </div>
        )}
      </div>

      {/* Events List */}
      {results.total_events > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Events Sidebar */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4 px-2">Detected Events</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {results.events.map((event) => {
                const risk = getRiskLevel(event.avg_score);
                const isSelected = selectedEvent?.event_id === event.event_id;

                return (
                  <div
                    key={event.event_id}
                    onClick={() => setSelectedEvent(event)}
                    className={`bg-slate-800/50 rounded-xl p-4 border-2 cursor-pointer transition-all transform hover:scale-[1.02] ${
                      isSelected 
                        ? 'border-blue-500 shadow-lg shadow-blue-500/20' 
                        : 'border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center font-bold text-white">
                          {event.event_id}
                        </div>
                        <div>
                          <div className="text-white font-semibold">
                            Event #{event.event_id}
                          </div>
                          <div className="text-sm text-slate-400">
                            {formatTime(event.event_start)} - {formatTime(event.event_end)}
                          </div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-lg text-xs font-bold border ${getRiskColor(risk.color)}`}>
                        {risk.label}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-slate-700/30 rounded-lg p-2">
                        <div className="text-slate-400 text-xs">Duration</div>
                        <div className="text-white font-semibold">{event.duration}s</div>
                      </div>
                      <div className="bg-slate-700/30 rounded-lg p-2">
                        <div className="text-slate-400 text-xs">Confidence</div>
                        <div className="text-white font-semibold">{(event.avg_score * 100).toFixed(0)}%</div>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="mt-3 flex items-center space-x-2 text-blue-400 text-sm">
                        <svg className="w-4 h-4 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                        <span>Playing video</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Video Player */}
          <div className="lg:sticky lg:top-6 h-fit">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
              {selectedEvent ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">Event #{selectedEvent.event_id}</h3>
                    <button
                      onClick={() => setSelectedEvent(null)}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="aspect-video bg-black rounded-lg overflow-hidden">
                    <video
                      key={selectedEvent.clip_url}
                      controls
                      autoPlay
                      className="w-full h-full"
                      src={`${API_URL}${selectedEvent.clip_url}`}
                      crossOrigin="anonymous"
                      onError={(e) => {
                        console.error('Video error:', e);
                        console.error('Video URL:', `${API_URL}${selectedEvent.clip_url}`);
                      }}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <div className="text-slate-400 text-xs mb-1">Time Range</div>
                      <div className="text-white font-semibold">
                        {formatTime(selectedEvent.event_start)} - {formatTime(selectedEvent.event_end)}
                      </div>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <div className="text-slate-400 text-xs mb-1">Duration</div>
                      <div className="text-white font-semibold">{selectedEvent.duration} seconds</div>
                    </div>
                  </div>

                  {/* Download Button */}
                  <a
                    href={`${API_URL}${selectedEvent.clip_url}`}
                    download={`event_${selectedEvent.event_id}_${selectedEvent.event_start}s-${selectedEvent.event_end}s.mp4`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg text-center transition-all transform hover:scale-105"
                  >
                    Download Clip
                  </a>
                </div>
              ) : (
                <div className="text-center py-16">
                  <svg className="w-20 h-20 text-slate-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <p className="text-slate-400">Select an event to view the video</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700 p-12 text-center">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">No Suspicious Activity Detected</h3>
          <p className="text-slate-400 mb-6">The surveillance video appears to be normal. No shoplifting events were found.</p>
          <button
            onClick={onReset}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105"
          >
            Analyze Another Video
          </button>
        </div>
      )}
    </div>
  );
}
