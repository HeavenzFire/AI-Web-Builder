
import React, { useState, useEffect } from 'react';
import { ExternalLinkIcon } from './Icons';

interface PreviewPanelProps {
  code: string;
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({ code }) => {
  const [title, setTitle] = useState('Preview');
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    const handleLoad = () => {
      if (iframe?.contentDocument) {
        setTitle(iframe.contentDocument.title || 'Preview');
      }
    };
    iframe?.addEventListener('load', handleLoad);
    return () => {
      iframe?.removeEventListener('load', handleLoad);
    };
  }, [code]);

  const openInNewTab = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-4 bg-slate-200 dark:bg-slate-800">
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-t-lg shadow-md px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-red-500 rounded-full"></span>
          <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-400 truncate px-4">{title}</div>
        <button onClick={openInNewTab} className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Open in new tab">
            <ExternalLinkIcon className="w-5 h-5" />
        </button>
      </div>
      <iframe
        ref={iframeRef}
        srcDoc={code}
        title="Website Preview"
        className="w-full flex-1 bg-white rounded-b-lg shadow-md border-none"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};

export default PreviewPanel;
