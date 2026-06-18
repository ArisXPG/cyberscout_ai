'use client';

import { useState, useRef } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export default function Scanner() {
  const [textInput, setTextInput] = useState('');
  const [scanResult, setScanResult] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  // Create a reference to our hidden file/webcam input for browser environments
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. CAPACITOR CAMERA CAPTURE WITH WEB FALLBACK
  const handleCameraCapture = async () => {
    try {
      setErrorMessage('');

      // Check if we are running as a native app (iOS/Android)
      if (Capacitor.isNativePlatform()) {
        const image = await Camera.getPhoto({
          quality: 85,
          allowEditing: false,
          resultType: CameraResultType.Base64,
          source: CameraSource.Camera,
        });

        if (image.base64String) {
          setCapturedImage(`data:image/jpeg;base64,${image.base64String}`);
          setScanResult('>> Native image captured. Ready for scanning execution.');
        }
      } else {
        // WEB FALLBACK: Trigger our hidden HTML input box
        fileInputRef.current?.click();
      }
    } catch (err: any) {
      console.error('Camera capture error:', err);
      if (!err.message?.includes('User cancelled')) {
        setErrorMessage(`Camera interface link error: ${err.message || err}`);
      }
    }
  };

  // Handle standard web file uploading/webcam capture strings
  const handleWebFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setCapturedImage(reader.result as string);
      setScanResult('>> Browser image/webcam token loaded. Ready for scanning execution.');
    };
    reader.readAsDataURL(file);
  };

  // 2. FORM SUBMISSION STREAM HANDLER
  const handleCustomSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!textInput.trim() && !capturedImage) || isScanning) return;

        setIsScanning(true);
        setScanResult('');
        setErrorMessage('');

        try {
        // FIX: Use the specific content structure required by the Vercel AI SDK
        const messageContent: any = [{ type: 'text', text: textInput || 'Analyze this snapshot image for cybersecurity threats, phishing, or manipulation risks.' }];
        
        if (capturedImage) {
            messageContent.push({
            type: 'image',
            image: capturedImage // The SDK automatically handles the base64 string here
            });
        }

        const response = await fetch('/api/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
            messages: [{ role: 'user', content: messageContent }]
            }),
        });
            } catch (err: any) {
                if (err.message.includes('429')) {
                    setErrorMessage('System overload detected. The AI is cooling down. Retrying in 5 seconds...');
                    setTimeout(() => handleCustomSubmit(e), 5000); // Wait 5s and retry
                } else {
                    setErrorMessage(err.message || 'Stream connection interrupted.');
                    setIsScanning(false);
                }
            }
    }
      // ... rest of your stream handling code remains the same

  const clearImage = () => {
    setCapturedImage(null);
    setScanResult('');
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-black border border-cyber-green/30 rounded-md shadow-[0_0_20px_rgba(0,255,65,0.15)]">
      <div className="flex justify-between items-center mb-4 border-b border-cyber-green/20 pb-2">
        <h2 className="text-xl font-bold tracking-widest text-cyber-green uppercase">
          [System_Scanner_v1.0]
        </h2>
        <span className="text-xs bg-cyber-green/10 text-cyber-green px-2 py-0.5 border border-cyber-green/40">
          ONLINE
        </span>
      </div>

      {/* Hidden browser file input fallback */}
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" // On mobile browsers, this opens the native camera immediately
        ref={fileInputRef} 
        onChange={handleWebFileChange} 
        className="hidden" 
      />

      {/* Terminal View Output */}
      <div className="h-64 overflow-y-auto mb-4 border border-cyber-green/20 p-4 bg-zinc-950 font-mono text-sm leading-relaxed rounded whitespace-pre-wrap text-cyber-green/90">
        {!scanResult && !isScanning && '>> Awaiting input stream... Deploy text targets or capture visual logs.'}
        {scanResult}

        {isScanning && (
          <div className="text-cyber-green animate-pulse mt-2">
            Connecting to threat vectors... Processing cryptographic layers... Analyzing elements...
          </div>
        )}
        
        {errorMessage && (
          <div className="text-red-500 border border-red-500/30 p-2 bg-red-950/20 mt-2">
            CRITICAL ERROR: {errorMessage}
          </div>
        )}
      </div>

      {/* Captured Image Preview Frame */}
      {capturedImage && (
        <div className="mb-4 p-2 border border-cyber-green/20 bg-zinc-950 rounded flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={capturedImage} 
              alt="Scan Target" 
              className="w-16 h-16 object-cover border border-cyber-green/40 rounded"
            />
            <span className="text-xs text-cyber-green/70 font-mono">[TARGET_IMAGE_ATTACHED.RAW]</span>
          </div>
          <button 
            type="button"
            onClick={clearImage}
            className="text-xs text-red-400 hover:text-red-500 border border-red-500/30 px-2 py-1 rounded bg-red-950/10"
          >
            [Dismantle]
          </button>
        </div>
      )}

      {/* Input controls */}
      <form onSubmit={handleCustomSubmit} className="space-y-4">
        <textarea
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Paste raw text, URLs, or leave blank and tap [Cam_Capture] to snap a picture..."
          className="w-full h-24 bg-zinc-900 border border-cyber-green/30 text-cyber-green p-3 rounded focus:outline-none focus:border-cyber-green text-sm font-mono placeholder:text-cyber-green/40"
        />

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCameraCapture}
            className="border border-cyber-green/50 text-cyber-green bg-transparent hover:bg-cyber-green/10 py-2.5 rounded font-mono uppercase text-sm tracking-wider font-bold transition-all"
          >
            [Cam_Capture]
          </button>
          
          <button
            type="submit"
            disabled={isScanning}
            className="bg-cyber-green/20 border border-cyber-green text-cyber-green hover:bg-cyber-green hover:text-black py-2.5 rounded font-mono uppercase text-sm tracking-wider font-bold transition-all disabled:opacity-50"
          >
            Execute_Scan
          </button>
        </div>
      </form>
    </div>
  );
}