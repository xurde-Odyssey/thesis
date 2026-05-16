// @ts-nocheck
import React, { useState } from 'react';

export const Model = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const processModel = async (action) => {
    if (!file) return alert("Please upload a file first");
    
    const formData = new FormData();
    formData.append('file', file);
    
    setStatus(`Processing ${action}...`);
    alert('Here');
    try {
      // Assuming your backend exposes /train and /evaluate endpoints
      const response = await fetch(`/api/model/${action}`, {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      setStatus(`${action} complete: ${JSON.stringify(result)}`);
    } catch (error) {
      setStatus("Error processing model");
    }
  };

  return (
    <div>
      <input type="file" accept=".xlsx, .csv" onChange={handleFileChange} />
      <button onClick={() => processModel('train')}>Train Model</button>
      <button onClick={() => processModel('evaluate')}>Evaluate Model</button>
      <p>Status: {status}</p>
    </div>
  );
};
