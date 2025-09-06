import { useEffect, useRef } from 'react';
// @ts-ignore
import { createTwoFilesPatch } from 'diff';
// @ts-ignore
import { html } from 'diff2html';
import 'diff2html/bundles/css/diff2html.min.css';

interface DiffViewerProps {
  originalCode: string;
  newCode: string;
  fileName: string;
  className?: string;
}

export default function DiffViewer({
  originalCode,
  newCode,
  fileName,
  className = ''
}: DiffViewerProps) {
  const diffContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (diffContainerRef.current && originalCode && newCode) {
      // Create unified diff
      const diffString = createTwoFilesPatch(
        `a/${fileName}`,
        `b/${fileName}`,
        originalCode,
        newCode,
        'Original',
        'Modified'
      );

      // Generate HTML diff
      const diffHtml = html(diffString, {
        drawFileList: true,
        matching: 'lines',
        outputFormat: 'side-by-side'
      });

      // Insert the HTML
      diffContainerRef.current.innerHTML = diffHtml;
    }
  }, [originalCode, newCode, fileName]);

  if (!originalCode || !newCode) {
    return (
      <div className={`p-4 text-center text-gray-500 border border-gray-200 rounded-md ${className}`}>
        Cole o código gerado para visualizar as diferenças
      </div>
    );
  }

  return (
    <div className={`diff-viewer ${className}`}>
      <div 
        ref={diffContainerRef}
        className="diff2html-wrapper"
        style={{ fontSize: '13px' }}
      />
    </div>
  );
}
