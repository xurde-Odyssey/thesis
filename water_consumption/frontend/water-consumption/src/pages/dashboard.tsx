import React, { useState, useRef } from 'react';
import { trainModel } from '../services/api';

export const Dashboard = () => {
  const [view, setView] = useState<'train' | 'report'>('train');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [metrics,setMetrics] = useState(
    {
      population: {
        cv: 0,
        mae: 0, 
        rmse: 0, 
        r2: 0
      },
      taps: {
        cv: 0,
        mae: 0, 
        rmse: 0, 
        r2: 0
      },
      consumption: {
        cv: 0,
        mae: 0, 
        rmse: 0, 
        r2: 0
      }
    }
  );

  const onBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadStatus('idle');
      setStatusMessage('');
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      setUploadStatus('error');
      setStatusMessage('Only CSV uploads are supported by the backend. Please choose a .csv file.');
      return;
    }

    setUploadStatus('uploading');
    setStatusMessage('Training models. This may take a little time...');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await trainModel(formData);

      if (response?.results) {
        setMetrics({
          population: {
            cv: response.results.population.time_series_cv_r2 ?? 'N/A',
            mae: response.results.population.fit_mae,
            rmse: response.results.population.fit_rmse,
            r2: response.results.population.fit_r2,
          },
          taps: {
            cv: response.results.taps.time_series_cv_r2 ?? 'N/A',
            mae: response.results.taps.fit_mae,
            rmse: response.results.taps.fit_rmse,
            r2: response.results.taps.fit_r2,
          },
          consumption: {
            cv: response.results.consumption.time_series_cv_r2 ?? 'N/A',
            mae: response.results.consumption.fit_mae,
            rmse: response.results.consumption.fit_rmse,
            r2: response.results.consumption.fit_r2,
          }
        });
        setUploadStatus('success');
        setStatusMessage(response.message || 'Model training completed successfully.');
        setTimeout(() => setView('report'), 150);
      } else {
        setUploadStatus('error');
        setStatusMessage('Training finished, but the response did not include model metrics.');
      }
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadStatus('error');
      setStatusMessage(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    }
  };

  return (
    <main className="main-body">
          {view === 'train' ? (
            <section>
              <h1 className="page-title">Train New Model</h1>
              <p className="page-subtitle">Upload dataset to initialize machine learning pipeline.</p>
              
              <div className="glass-card">
                <div className={`upload-zone ${selectedFile ? 'has-file' : ''}`}>
                  {/* Hidden Input */}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={onFileChange} 
                    accept=".csv" 
                    style={{ display: 'none' }} 
                  />
                  
                  <div className="upload-content">
                    <p className="upload-text">
                      {selectedFile ? `Selected: ${selectedFile.name}` : "Drop your .csv file here"}
                    </p>


                <div style={{border: '2px dashed #cbd5e1', borderRadius: 12, padding: '60px', textAlign: 'center'}}>
                  <p style={{color: '#64748b', marginBottom: '20px'}}>Drop your .csv file here</p>
                 
                  <div className="button-group">
                      <button className="upload-btn" onClick={onBrowseClick}>
                        {selectedFile ? "Change File" : "Browse Files"}
                      </button>
                      <br />
                      
                      {selectedFile && (
                        <button 
                          className="train-btn" 
                          onClick={handleUploadSubmit}
                          disabled={uploadStatus === 'uploading'}
                        >
                          {uploadStatus === 'uploading' ? 'Processing...' : 'Start Training'}
                        </button>
                      )}
                    </div>
                     
                </div>
                    
                    <p style={{marginTop: '12px', color: '#64748b'}}>
                      Required columns: year, ward, month, demand, population, holidays, no_of_taps
                    </p>
                    {uploadStatus === 'success' && <p className="status-msg success">✓ {statusMessage}</p>}
                    {uploadStatus === 'error' && <p className="status-msg error">✕ {statusMessage}</p>}
                    {uploadStatus === 'uploading' && <p className="status-msg">Processing training request...</p>}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section>
              <h1 className="page-title">Model Performance</h1>
              <p className="page-subtitle">Training summary for the currently deployed models used by the analytics dashboard.</p>
              {statusMessage && <p style={{color: '#64748b', marginBottom: '16px'}}>{statusMessage}</p>}
              
              <div className="glass-card">
                <h3 style={{marginBottom: '20px'}}>Population model metrics</h3>
                   <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px'}}>
                    <MetricCard label="Cross Validation" value={metrics.population.cv} />
                    <MetricCard label="MAE" value={metrics.population.mae} />
                    <MetricCard label="RMSE" value={metrics.population.rmse} />
                    <MetricCard label="R²" value={metrics.population.r2} />
                </div>
              </div>

              <div className="glass-card">
                <h3 style={{marginBottom: '20px'}}>Tap connection model metrics</h3>
                   <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px'}}> 
                    <MetricCard label="Cross Validation" value={metrics.taps.cv} />
                    <MetricCard label="MAE" value={metrics.taps.mae} />
                    <MetricCard label="RMSE" value={metrics.taps.rmse} />
                    <MetricCard label="R²" value={metrics.taps.r2} />
                </div>
              </div>

              <div className="glass-card">
                <h3 style={{marginBottom: '20px'}}>Demand model metrics</h3>
                   <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px'}}>
                    <MetricCard label="Cross Validation" value={metrics.consumption.cv} />
                    <MetricCard label="MAE" value={metrics.consumption.mae} />
                    <MetricCard label="RMSE" value={metrics.consumption.rmse} />
                    <MetricCard label="R²" value={metrics.consumption.r2} />
                </div>
              </div>
            </section>
          )}
        </main>
  );
};


// Helper Component for Stats
const MetricCard = ({ label, value }: { label: string, value: any }) => (
  <div className="glass-card" style={{padding: '20px'}}>
    <span style={{fontSize: '0.8rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.5px'}}>{label}</span>
    <div style={{fontSize: '1.8rem', fontWeight: 800, marginTop: '8px'}}>{value}</div>
  </div>
);
