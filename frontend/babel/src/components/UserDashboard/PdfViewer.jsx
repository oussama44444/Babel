import React, { useEffect, useRef, useState } from 'react';
// Use legacy build to improve compatibility with Vite bundling
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

export default function PdfViewer({ data /* ArrayBuffer */ }) {
  const canvasRef = useRef(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Try to dynamically resolve a pdf.js worker via Vite-compatible imports.
    // We attempt several likely paths and fall back to a CDN if none resolve.
    (async () => {
      const candidates = [
        'pdfjs-dist/legacy/build/pdf.worker.js?url',
        'pdfjs-dist/build/pdf.worker.js?url',
        'pdfjs-dist/build/pdf.worker.min.js?url'
      ];
      let resolved = false;
      for (const p of candidates) {
        try {
          const mod = await import(/* @vite-ignore */ p);
          // The import returns a URL string as the default export when using ?url
          const url = mod && (mod.default || mod);
          if (url) {
            GlobalWorkerOptions.workerSrc = url;
            resolved = true;
            break;
          }
        } catch (err) {
          // ignore and try next candidate
        }
      }
      if (!resolved) {
        // Last-resort CDN fallback (pins to version in package.json). This avoids
        // crashing the module import when Vite cannot resolve the worker file.
        GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@5.4.149/build/pdf.worker.min.js';
        console.warn('Using CDN fallback for pdf.worker');
      }
    })();
    let cancelled = false;
  const render = async () => {
      if (!data) return;
      // Use worker-enabled loading task; pdf.js will use the worker URL set above.
      // If worker isn't available or fails, pdf.js will throw and we'll surface an error.
      const loadingTask = getDocument({ data });
      let pdf;
      try {
        pdf = await loadingTask.promise;
      } catch (err) {
        console.error('Pdf load error', err);
        setError(err.message || 'Failed to load PDF');
        return;
      }
      if (cancelled) return;
      setPageCount(pdf.numPages || 0);
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      await page.render(renderContext).promise;
    };
    render().catch(err => {
      console.error('Pdf render error', err);
      setError(err.message || 'Failed to render PDF');
    });
    return () => { cancelled = true; };
  }, [data, pageNum]);

  return (
    <div className="w-full h-full p-2 flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <div>Page {pageNum} / {pageCount}</div>
        <div>
          <button onClick={() => setPageNum(n => Math.max(1, n - 1))} className="px-2 py-1 bg-gray-200 rounded mr-2">Prev</button>
          <button onClick={() => setPageNum(n => Math.min(pageCount, n + 1))} className="px-2 py-1 bg-gray-200 rounded">Next</button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center">
        {error ? <div className="text-red-600">{error}</div> : <canvas ref={canvasRef} />}
      </div>
    </div>
  );
}
