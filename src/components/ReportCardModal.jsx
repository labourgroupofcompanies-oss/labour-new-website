import React, { useState, useEffect } from 'react';
import { 
  X, ZoomIn, ZoomOut, RotateCcw, FileText, 
  Printer, Download, ExternalLink 
} from 'lucide-react';

export default function ReportCardModal({ isOpen, onClose }) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const pdfUrl = "/assets/sample-report-card.pdf";

  // Reset zoom on open & lock background scroll
  useEffect(() => {
    if (isOpen) {
      setZoomLevel(1);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => {
    // Open the PDF for printing or trigger print window
    const printWindow = window.open(pdfUrl, '_blank');
    if (printWindow) {
      printWindow.focus();
    } else {
      window.print();
    }
  };

  return (
    <div className="report-modal-overlay" onClick={onClose}>
      
      {/* Scoped Styling for Embedded PDF Viewer */}
      <style>{`
        .report-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(15, 23, 42, 0.88);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          box-sizing: border-box;
        }

        .report-modal-container {
          background: #0f172a;
          width: 100%;
          max-width: 1000px;
          height: 94vh;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.6);
          overflow: hidden;
          animation: slideUpModal 0.25s ease-out;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        @keyframes slideUpModal {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .report-modal-header {
          padding: 0.85rem 1.25rem;
          border-bottom: 1px solid #1e293b;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #0f172a;
          gap: 0.75rem;
          color: #ffffff;
        }

        .report-modal-body {
          flex: 1;
          overflow: auto;
          -webkit-overflow-scrolling: touch;
          display: flex;
          flex-direction: column;
          align-items: center;
          background: #334155;
          position: relative;
          padding: 1.5rem 1rem;
          box-sizing: border-box;
        }

        .pdf-embed-wrapper {
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.35);
          width: 100%;
          max-width: 780px;
          margin: 0 auto;
          display: flex;
          justify-content: center;
          transition: transform 0.2s ease;
          overflow: hidden;
        }

        .report-modal-footer {
          padding: 0.75rem 1.25rem;
          border-top: 1px solid #1e293b;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #0f172a;
          flex-wrap: wrap;
          gap: 0.75rem;
          color: #ffffff;
        }

        /* Mobile View Adjustments */
        @media (max-width: 680px) {
          .report-modal-overlay {
            padding: 0.25rem;
          }
          .report-modal-container {
            height: 98vh;
            border-radius: 10px;
          }
          .report-modal-body {
            padding: 0.5rem 0.25rem;
          }
          .pdf-embed-wrapper {
            border-radius: 4px;
          }
          .report-modal-footer {
            padding: 0.65rem 0.75rem;
          }
        }

        /* Print Media Styles */
        @media print {
          body * {
            visibility: hidden;
          }
          .pdf-embed-wrapper, .pdf-embed-wrapper * {
            visibility: visible;
          }
          .pdf-embed-wrapper {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
          .report-modal-overlay, .report-modal-container {
            background: transparent !important;
            padding: 0 !important;
            position: static !important;
          }
          .report-modal-header, .report-modal-footer {
            display: none !important;
          }
        }
      `}</style>
      
      <div 
        className="report-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Top Header */}
        <div className="report-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
            <div style={{ background: 'rgba(0, 82, 255, 0.2)', color: '#38bdf8', padding: '6px 8px', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <FileText size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 className="report-header-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Real PDF Preview • Labour Academy Report Card
              </h3>
              <span className="report-header-sub" style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Official Terminal Report Card (Basic 7) • Generated by Labour Edu App
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {/* Open in Full Tab */}
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{
                fontSize: '0.75rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 600,
                color: '#e2e8f0',
                background: '#1e293b',
                borderColor: '#334155',
                textDecoration: 'none'
              }}
              title="Open real PDF in new tab"
            >
              <ExternalLink size={13} /> Open Full PDF
            </a>

            {/* Download PDF Button */}
            <a
              href={pdfUrl}
              download="Labour-Academy-Terminal-Report-Card.pdf"
              className="btn btn-secondary"
              style={{
                fontSize: '0.75rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 600,
                color: '#e2e8f0',
                background: '#1e293b',
                borderColor: '#334155',
                textDecoration: 'none'
              }}
              title="Download original PDF file"
            >
              <Download size={13} /> Download
            </a>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#94a3b8',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Body: Embedded Real PDF Document */}
        <div className="report-modal-body" style={{ padding: 0, overflow: 'hidden', height: '100%' }}>
          <object
            data={pdfUrl}
            type="application/pdf"
            width="100%"
            height="100%"
            style={{ width: '100%', height: '100%', minHeight: '80vh', border: 'none', display: 'block' }}
          >
            <iframe 
              src={pdfUrl} 
              title="Official Labour Academy Terminal Report Card PDF"
              width="100%"
              height="100%"
              style={{
                width: '100%',
                height: '100%',
                minHeight: '80vh',
                border: 'none',
                display: 'block',
                background: '#ffffff'
              }}
            >
              <div style={{ padding: '2rem', textAlign: 'center', color: '#ffffff' }}>
                <p>Your browser doesn't automatically display inline PDFs.</p>
                <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Click here to open and view the PDF
                </a>
              </div>
            </iframe>
          </object>
        </div>

        {/* Modal Bottom Reader Toolbar */}
        <div className="report-modal-footer">
          
          {/* Zoom Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8', marginRight: '4px', fontWeight: 500 }}>Zoom:</span>
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.max(0.65, prev - 0.15))}
              className="btn btn-secondary"
              style={{ padding: '4px 8px', borderRadius: '6px', background: '#1e293b', color: '#fff', borderColor: '#334155' }}
              title="Zoom Out"
            >
              <ZoomOut size={15} />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.min(1.8, prev + 0.15))}
              className="btn btn-secondary"
              style={{ padding: '4px 8px', borderRadius: '6px', background: '#1e293b', color: '#fff', borderColor: '#334155' }}
              title="Zoom In"
            >
              <ZoomIn size={15} />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
              className="btn btn-secondary"
              style={{ padding: '4px 8px', borderRadius: '6px', background: '#1e293b', color: '#fff', borderColor: '#334155' }}
              title="Reset Zoom"
            >
              <RotateCcw size={15} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {/* Print / Save PDF Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-secondary"
              style={{
                fontSize: '0.82rem',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#1e293b',
                color: '#fff',
                borderColor: '#334155'
              }}
            >
              <Printer size={15} /> Print / Save as PDF
            </button>

            {/* WhatsApp Call To Action */}
            <a
              href="https://wa.me/233245660622?text=Hello%20Labour%20Edu!%20I%20saw%20the%20official%20Labour%20Academy%20sample%20report%20card%20and%20want%20to%20get%20this%20set%20up%20for%20my%20school."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{
                fontSize: '0.82rem',
                padding: '0.5rem 1.15rem',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              Get This For Your School
            </a>
          </div>

        </div>

      </div>
    </div>
  );
}

