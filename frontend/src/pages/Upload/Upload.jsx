import React, { useState } from 'react';
import { useFiles } from '../../context/FileContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { 
  UploadCloud, 
  Cpu, 
  Lock, 
  FileCheck, 
  Server, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Upload = () => {
  const { addFile } = useFiles();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { title: 'Local Asymmetric Bind', desc: 'Acquiring local browser ECC Session keys' },
    { title: 'AES-256 Envelope Locking', desc: 'Encrypting plaintext payload at the local network edge' },
    { title: 'SHA-256 Chunk Hash Anchor', desc: 'Generating proof hashes to secure file integrity' },
    { title: 'Storj Node Dispersal', desc: 'Dispersing encrypted chunks across decentralized storage nodes' },
    { title: 'Secure Vault Write Complete', desc: 'File catalog metadata committed' }
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      setSelectedFiles(files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      setSelectedFiles(files);
    }
  };

  const executeUpload = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    setCurrentStep(0);

    for (let step = 0; step < steps.length; step++) {
      setCurrentStep(step);
      // Simulate cryptographic processing time
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Add all uploaded files to context
    selectedFiles.forEach(file => {
      const extension = file.name.substring(file.name.lastIndexOf('.') + 1) || 'bin';
      const mockHash = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      
      addFile({
        id: `file-${Date.now()}-${Math.floor(Math.random()*1000)}`,
        name: file.name,
        size: file.size,
        type: extension,
        uploadDate: new Date().toISOString().split('T')[0],
        algorithm: 'AES-256-GCM',
        hash: mockHash,
        cloudProvider: 'Storj Decentralized Storage',
        owner: 'ME',
        sharedWith: [],
        status: 'Encrypted'
      });
    });

    setUploading(false);
    setSelectedFiles([]);
    toast.success('All files encrypted and anchored successfully!');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Zero-Knowledge Cloud Upload</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Files are hashed and envelope encrypted in memory before leaving your desktop node.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Upload Drop area */}
          <div className="lg:col-span-2 space-y-4">
            <Card 
              glass
              className={`border-2 border-dashed h-72 flex flex-col items-center justify-center text-center p-6 transition-all ${
                dragActive ? 'border-blue-500 bg-blue-50/5 dark:bg-blue-500/5' : 'border-slate-200 dark:border-slate-800/80'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                multiple
                id="file-upload-input"
                className="hidden"
                onChange={handleFileChange}
                disabled={uploading}
              />
              
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <UploadCloud className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    Drag and drop file chunks here
                  </p>
                  <p className="text-slate-400">
                    or{' '}
                    <label htmlFor="file-upload-input" className="text-blue-500 font-bold hover:underline cursor-pointer">
                      browse local filesystem
                    </label>
                  </p>
                </div>
              </div>
            </Card>

            {/* List of files staging to encrypt */}
            {selectedFiles.length > 0 && !uploading && (
              <Card className="p-4 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span>File Chunks Staged</span>
                  <span className="text-slate-450">{selectedFiles.length} Selected</span>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedFiles.map((file, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs p-2 rounded bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-850">
                      <span className="font-semibold text-slate-800 dark:text-slate-350 truncate max-w-[280px]">{file.name}</span>
                      <span className="text-slate-450 text-[10px]">{Math.round(file.size / 1024)} KB</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <Button size="sm" variant="outline" onClick={() => setSelectedFiles([])}>Clear</Button>
                  <Button size="sm" onClick={executeUpload}>Encrypt and Upload</Button>
                </div>
              </Card>
            )}
          </div>

          {/* Cryptographic Step Tracker during uploading */}
          <div>
            <Card className="h-full flex flex-col justify-between p-5 space-y-4">
              <div className="space-y-1 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                  Edge cryptographic steps
                </h3>
                <p className="text-[10px] text-slate-400">Secure pipeline telemetry</p>
              </div>

              <div className="flex-1 space-y-6 py-4">
                {steps.map((step, idx) => {
                  const isActive = idx === currentStep && uploading;
                  const isCompleted = idx < currentStep && uploading;
                  
                  return (
                    <div key={idx} className="flex gap-3 items-start relative">
                      {/* Connection bar */}
                      {idx < steps.length - 1 && (
                        <div className={`absolute left-2.5 top-6 bottom-0 w-0.5 border-l-2 ${
                          isCompleted ? 'border-blue-500' : 'border-dashed border-slate-200 dark:border-slate-800'
                        }`}></div>
                      )}

                      {/* Step Indicator Dot */}
                      <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold border transition-colors ${
                        isCompleted ? 'bg-blue-500 text-white border-blue-500' :
                        isActive ? 'bg-blue-600 text-white border-blue-600 animate-ping-custom' :
                        'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-900 dark:border-slate-800'
                      }`}>
                        {idx + 1}
                      </div>

                      <div className="space-y-0.5">
                        <h4 className={`text-[11px] font-bold transition-colors ${
                          isActive ? 'text-blue-500' : 
                          isCompleted ? 'text-slate-800 dark:text-slate-300' : 'text-slate-400'
                        }`}>
                          {step.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-450 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!uploading && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 flex items-start gap-2 text-[10px] text-slate-500 leading-normal">
                  <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>Ready to stream file chunks. Decrypted bytes are never written to any disk caching indexes.</span>
                </div>
              )}

            </Card>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};
