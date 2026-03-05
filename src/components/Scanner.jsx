import React, { useState, useRef } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Camera, Upload, Loader2, RotateCcw, X, Plus, ImageIcon, AlertCircle } from 'lucide-react';
import useCamera from '../hooks/useCamera';
import { identifyBottles } from '../services/claudeService';
import { validateImageFile, getFileInfo, compressImage, createThumbnail } from '../utils/imageValidation';
import { useToast } from '../context/ToastContext';

const MAX_IMAGES = 5;

export default function Scanner({ onBottlesIdentified }) {
  const { webcamRef, hasCamera, cameraError } = useCamera();
  const [images, setImages] = useState([]); // Array of { dataUrl, info }
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();

  const addImage = async (dataUrl, file = null) => {
    if (images.length >= MAX_IMAGES) {
      showToast(`Maximum ${MAX_IMAGES} images allowed`, 'error');
      return;
    }

    const compressed = await compressImage(dataUrl);
    const info = file
      ? { ...getFileInfo(file), width: compressed.width, height: compressed.height }
      : { name: 'Camera capture', type: 'image/jpeg', sizeMB: (compressed.dataUrl.length * 0.75 / 1024 / 1024).toFixed(1), width: compressed.width, height: compressed.height };

    setImages((prev) => [...prev, { dataUrl: compressed.dataUrl, info }]);
    setError(null);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCapture = async () => {
    if (webcamRef.current) {
      const screenshot = webcamRef.current.getScreenshot();
      if (screenshot) await addImage(screenshot);
    }
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        showToast(validation.errors[0], 'error');
        continue;
      }

      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target.result);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
        await addImage(dataUrl, file);
      } catch {
        showToast(`Failed to read ${file.name}`, 'error');
      }
    }

    // Reset input so the same file can be selected again
    e.target.value = '';
  };

  const analyzeImages = async () => {
    if (images.length === 0) return;

    setScanning(true);
    setError(null);
    try {
      const imageDataUrls = images.map((img) => img.dataUrl);
      const bottles = await identifyBottles(imageDataUrls);
      if (!bottles || bottles.length === 0) {
        setError("Couldn't identify any bottles. Try again with better lighting.");
        return;
      }

      // Create thumbnails from the scanned images and attach to each bottle
      const thumbnails = await Promise.all(
        imageDataUrls.map((url) => createThumbnail(url, 200, 0.75))
      );
      // If single image, all bottles get that image; if multiple, use first available
      const sourceThumb = thumbnails.find(Boolean) || null;
      const bottlesWithImages = bottles.map((b) => ({
        ...b,
        imageUrl: sourceThumb,
      }));

      onBottlesIdentified(bottlesWithImages);
      showToast(`Found ${bottles.length} bottle${bottles.length > 1 ? 's' : ''}!`, 'success');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    setImages([]);
    setError(null);
    setScanning(false);
  };

  const showCamera = images.length === 0;

  return (
    <div className="flex flex-col items-center px-4 py-6 space-y-5">
      <h2 className="text-2xl font-display font-bold text-primary">Scan Bottles</h2>
      <p className="text-secondary text-sm text-center">
        {images.length === 0
          ? 'Capture or upload photos of your bottles'
          : `${images.length}/${MAX_IMAGES} image${images.length > 1 ? 's' : ''} — add more or analyze`}
      </p>

      {/* Camera / Main Preview Area */}
      {showCamera && (
        <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden bg-card">
          {hasCamera ? (
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: 'environment', width: 720, height: 960 }}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-secondary space-y-3 p-6">
              <Camera size={48} className="text-gold" />
              <p className="text-center text-sm">{cameraError || 'Upload a photo to get started'}</p>
            </div>
          )}
          <motion.div
            className="absolute inset-0 rounded-2xl border-2 border-gold pointer-events-none"
            animate={prefersReduced ? {} : { opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      )}

      {/* Image Thumbnails Strip */}
      {images.length > 0 && (
        <div className="w-full max-w-sm">
          <div className="flex gap-3 overflow-x-auto pb-2" style={{ WebkitOverflowScrolling: 'touch' }}>
            <AnimatePresence>
              {images.map((img, i) => (
                <motion.div
                  key={i}
                  layout
                  initial={prefersReduced ? {} : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 300 }}
                  className="relative shrink-0 w-24 h-32 rounded-xl overflow-hidden bg-card border border-white/10"
                >
                  <img src={img.dataUrl} alt={`Bottle ${i + 1}`} className="w-full h-full object-cover" />

                  {/* Scanning overlay */}
                  {scanning && (
                    <>
                      <motion.div
                        className="absolute left-0 right-0 h-0.5 bg-teal shadow-lg shadow-teal/50"
                        initial={{ top: 0 }}
                        animate={prefersReduced ? {} : { top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      />
                      <div className="absolute inset-0 bg-navy/40 flex items-center justify-center">
                        <Loader2 className="animate-spin text-gold" size={20} />
                      </div>
                    </>
                  )}

                  {/* Remove button */}
                  {!scanning && (
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-navy/80 flex items-center justify-center"
                    >
                      <X size={12} className="text-primary" />
                    </button>
                  )}

                  {/* File info badge */}
                  <div className="absolute bottom-0 left-0 right-0 bg-navy/80 px-1.5 py-0.5 text-[9px] text-secondary truncate">
                    {img.info.width}x{img.info.height} &middot; {img.info.sizeMB}MB
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Add more button */}
            {images.length < MAX_IMAGES && !scanning && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 w-24 h-32 rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1.5 text-secondary hover:border-gold/50 hover:text-gold transition-colors"
              >
                <Plus size={20} />
                <span className="text-[10px]">Add more</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-sm text-center max-w-sm w-full flex items-center gap-2"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 flex-wrap justify-center">
        {images.length === 0 ? (
          <>
            {hasCamera && (
              <button
                onClick={handleCapture}
                className="w-16 h-16 rounded-full bg-gold flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                aria-label="Capture photo"
              >
                <Camera size={28} className="text-navy" />
              </button>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="h-16 px-6 rounded-full bg-card border border-white/10 flex items-center gap-2 text-primary text-sm active:scale-95 transition-transform"
            >
              <Upload size={18} />
              Upload Photo{images.length === 0 ? '' : 's'}
            </button>
          </>
        ) : !scanning ? (
          <>
            {hasCamera && (
              <button
                onClick={handleCapture}
                className="h-12 px-5 rounded-full bg-card border border-white/10 flex items-center gap-2 text-primary text-sm active:scale-95 transition-transform"
                aria-label="Capture another photo"
              >
                <Camera size={16} />
                Capture
              </button>
            )}
            <button
              onClick={analyzeImages}
              className="h-12 px-6 rounded-full bg-gold flex items-center gap-2 text-navy font-semibold text-sm active:scale-95 transition-transform shadow-lg"
            >
              <ImageIcon size={16} />
              Analyze {images.length} Image{images.length > 1 ? 's' : ''}
            </button>
            <button
              onClick={handleReset}
              className="h-12 px-5 rounded-full bg-card border border-white/10 flex items-center gap-2 text-secondary text-sm active:scale-95 transition-transform"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 text-secondary text-sm">
            <Loader2 className="animate-spin text-gold" size={18} />
            Analyzing {images.length} image{images.length > 1 ? 's' : ''}...
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        multiple
        onChange={handleUpload}
        className="hidden"
      />
    </div>
  );
}
