import { useRef, useState, useCallback, useEffect } from 'react';

export default function useCamera() {
  const webcamRef = useRef(null);
  const [image, setImage] = useState(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    async function checkCamera() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        setHasCamera(videoDevices.length > 0);
        if (videoDevices.length === 0) {
          setCameraError('No camera detected. Please use the upload option.');
        }
      } catch (err) {
        setHasCamera(false);
        setCameraError('Camera access denied. Please use the upload option.');
      }
    }
    checkCamera();
  }, []);

  const captureImage = useCallback(() => {
    if (webcamRef.current) {
      const screenshot = webcamRef.current.getScreenshot();
      if (screenshot) {
        setImage(screenshot);
        return screenshot;
      }
    }
    return null;
  }, []);

  const uploadImage = useCallback((file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        setImage(dataUrl);
        resolve(dataUrl);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }, []);

  return {
    webcamRef,
    image,
    setImage,
    captureImage,
    uploadImage,
    hasCamera,
    cameraError,
  };
}
