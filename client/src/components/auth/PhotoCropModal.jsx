import React, { useRef, useState } from 'react';
import { AlertTriangle, Image as ImageIcon } from 'lucide-react';

export function PhotoCropModal({ imageSrc, onCancel, onSave }) {
  const [zoom, setZoom] = useState(1.15);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const imgRef = useRef(null);

  const handlePointerDown = (e) => {
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setOffset((prev) => ({
      x: Math.max(-120, Math.min(120, prev.x + dx)),
      y: Math.max(-120, Math.min(120, prev.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  const handleSave = () => {
    const canvas = document.createElement('canvas');
    const size = 320;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    if (img && img.complete && img.naturalWidth > 0) {
      const box = 320;
      const circleDiameter = 236;
      const scaleRatio = size / circleDiameter;
      const baseScale = Math.max(box / img.naturalWidth, box / img.naturalHeight);
      const drawW = img.naturalWidth * baseScale * zoom * scaleRatio;
      const drawH = img.naturalHeight * baseScale * zoom * scaleRatio;
      const cx = size / 2 + offset.x * scaleRatio;
      const cy = size / 2 + offset.y * scaleRatio;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
      onSave(canvas.toDataURL('image/jpeg', 0.9));
    } else {
      onSave(imageSrc);
    }
  };

  return (
    <div className="modal-backdrop" onMouseUp={handlePointerUp} onMouseLeave={handlePointerUp}>
      <div
        className="modal-card"
        style={{ width: 416, padding: '28px 28px 24px', textAlign: 'center' }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
          Crop your photo
        </h2>
        <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 20px', lineHeight: 1.45 }}>
          For best results, use a PNG or JPG image at least 300 × 300px.
        </p>

        {/* Square image area with circular vignette mask (Page 9) */}
        <div
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          style={{
            position: 'relative',
            width: 320,
            height: 320,
            margin: '0 auto 18px',
            borderRadius: 10,
            overflow: 'hidden',
            background: '#18171d',
            cursor: 'grab',
            userSelect: 'none',
          }}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Crop preview"
            draggable={false}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 236,
                height: 236,
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.92)',
                boxShadow: '0 0 0 999px rgba(18, 17, 22, 0.48)',
              }}
            />
          </div>
        </div>

        {/* Zoom slider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            width: 320,
            margin: '0 auto 22px',
          }}
        >
          <ImageIcon size={14} color="#8a8a96" />
          <input
            type="range"
            min="1"
            max="2.5"
            step="0.02"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            style={{ flex: 1, accentColor: '#18171d', cursor: 'pointer' }}
          />
          <ImageIcon size={18} color="#5f5f69" />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              padding: '12px 16px',
              fontSize: 14,
              fontWeight: 500,
              color: '#5f5f69',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn-dark"
            style={{ flex: 1.5, padding: '12px 18px', borderRadius: 10 }}
          >
            Save Photo
          </button>
        </div>
      </div>
    </div>
  );
}

export function UploadFailedModal({ onCancel, onRetry }) {
  return (
    <div className="modal-backdrop">
      <div
        className="modal-card"
        style={{ width: 396, padding: '28px 26px 24px', textAlign: 'center' }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
          Upload failed
        </h2>
        <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 20px' }}>
          Check your connection and try again.
        </p>

        <div
          style={{
            height: 290,
            borderRadius: 12,
            background: '#efede8',
            border: '1px solid #e2e0e6',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            <AlertTriangle size={20} color="#353241" />
          </div>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#353241' }}>Upload failed</span>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              padding: '12px 16px',
              fontSize: 14,
              fontWeight: 500,
              color: '#5f5f69',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="btn-dark"
            style={{ flex: 1.5, padding: '12px 18px', borderRadius: 10 }}
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
