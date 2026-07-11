import React, { useState, useRef, useEffect } from 'react';
import { useAuth, useToast } from '../../context/AppContext';
import Modal from '../Modal/Modal';
import Avatar from '../Avatar/Avatar';
import { FiCamera, FiImage, FiTrash2, FiRefreshCw, FiCheck, FiArrowLeft } from 'react-icons/fi';
import './ProfilePictureEditor.css';

const ProfilePictureEditor = ({ size = 'xlarge', onImageChange }) => {
  const { currentUser, uploadProfileImage, deleteProfileImage } = useAuth();
  const { showToast } = useToast();
  
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [view, setView] = useState('options'); // 'options' | 'camera' | 'preview'
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const handleOpenOptions = () => {
    setView('options');
    setIsOptionsOpen(true);
  };

  const handleClose = () => {
    stopCamera();
    setIsOptionsOpen(false);
    setView('options');
    setCapturedImage(null);
  };



  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsUploading(true);
        const uploadedUrl = await uploadProfileImage(file);
        if (onImageChange) {
          onImageChange(uploadedUrl);
        }
        handleClose();
      } catch (err) {
        showToast("Failed to upload image. Try again!", "error");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const startCamera = async () => {
    try {
      setView('camera');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      showToast("Could not access camera. Please check permissions.", "error");
      setView('options');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const videoWidth = video.videoWidth || 640;
      const videoHeight = video.videoHeight || 480;
      const size = Math.min(videoWidth, videoHeight);
      
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      // Square crop logic
      const sx = (videoWidth - size) / 2;
      const sy = (videoHeight - size) / 2;
      
      // Mirror the draw on canvas so it matches standard mirror selfie perspective
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
      
      ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
      
      // Reset transform
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedImage(dataUrl);
      stopCamera();
      setView('preview');
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const handleSaveCaptured = async () => {
    if (!capturedImage) return;
    try {
      setIsUploading(true);
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      const file = new File([blob], "profile-picture.jpg", { type: "image/jpeg" });
      const uploadedUrl = await uploadProfileImage(file);
      if (onImageChange) {
        onImageChange(uploadedUrl);
      }
      handleClose();
    } catch (err) {
      showToast("Failed to upload captured photo!", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    try {
      setIsUploading(true);
      await deleteProfileImage();
      if (onImageChange) {
        onImageChange('');
      }
      handleClose();
    } catch (err) {
      showToast("Failed to remove profile image!", "error");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="profile-pic-editor-container">
      <button 
        type="button" 
        className="profile-avatar-clickable" 
        onClick={handleOpenOptions} 
        title="Change Profile Picture"
        style={{ border: 'none', background: 'transparent', padding: 0, outline: 'none' }}
      >
        <Avatar src={currentUser?.profilePicture} name={currentUser?.name} size={size} />
        <div className="camera-overlay">
          <FiCamera className="camera-overlay-icon" />
          <span className="camera-overlay-text">CHANGE</span>
        </div>
      </button>

      <Modal 
        isOpen={isOptionsOpen} 
        onClose={handleClose} 
        title={
          view === 'camera' 
            ? "Take Photo" 
            : view === 'preview' 
              ? "Preview Photo" 
              : "Profile Photo"
        }
      >
        {isUploading ? (
          <div className="editor-loading-state">
            <div className="editor-spinner"></div>
            <p>Processing image...</p>
          </div>
        ) : (
          <>
            {view === 'options' && (
              <div className="whatsapp-options-grid">
                <button type="button" className="whatsapp-option-btn" onClick={startCamera}>
                  <div className="option-icon-circle camera-theme">
                    <FiCamera />
                  </div>
                  <span>Camera</span>
                </button>

                <label className="whatsapp-option-btn" style={{ cursor: 'pointer' }}>
                  <input 
                    type="file" 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                  />
                  <div className="option-icon-circle gallery-theme">
                    <FiImage />
                  </div>
                  <span>Gallery</span>
                </label>

                {currentUser?.profilePicture && (
                  <button type="button" className="whatsapp-option-btn" onClick={handleRemovePhoto}>
                    <div className="option-icon-circle remove-theme">
                      <FiTrash2 />
                    </div>
                    <span>Remove</span>
                  </button>
                )}
              </div>
            )}

            {view === 'camera' && (
              <div className="camera-feed-container">
                <div className="video-wrapper">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="webcam-video"
                  />
                  <div className="circle-mask-overlay"></div>
                </div>
                
                <div className="camera-actions-row">
                  <button type="button" className="btn btn-secondary back-btn" onClick={() => setView('options')}>
                    <FiArrowLeft /> Back
                  </button>
                  <button type="button" className="shutter-btn" onClick={capturePhoto} title="Capture Image">
                    <div className="shutter-inner"></div>
                  </button>
                  <div style={{ width: '70px' }}></div> {/* Spacer to keep shutter centered */}
                </div>
              </div>
            )}

            {view === 'preview' && (
              <div className="preview-captured-container">
                <div className="preview-wrapper">
                  <img src={capturedImage} alt="Captured preview" className="captured-preview-img" />
                  <div className="circle-mask-overlay"></div>
                </div>

                <div className="preview-actions-row">
                  <button type="button" className="btn btn-secondary" onClick={handleRetake}>
                    <FiRefreshCw /> Retake
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleSaveCaptured}>
                    <FiCheck /> Use Photo
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Modal>

      {/* Hidden canvas for drawing frame */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default ProfilePictureEditor;
