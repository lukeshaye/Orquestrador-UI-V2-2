import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Copy, Check, Sun, Moon } from 'lucide-react';
import { showSuccessToast } from '@/react-app/lib/toast';

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  showCopyButton?: boolean;
  placeholder?: string;
  height?: string;
}

export default function CodeEditor({
  value,
  onChange,
  language = 'typescript',
  readOnly = false,
  showCopyButton = false,
  placeholder,
  height = '300px'
}: CodeEditorProps) {
  const [copied, setCopied] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  const handleCopy = async () => {
    if (value) {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showSuccessToast('Código copiado para a área de transferência!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  return (
    <div className="relative border border-gray-300 rounded-md overflow-hidden">
      <div className="absolute top-2 right-2 z-10 flex space-x-2">
        <button
          onClick={toggleTheme}
          className="flex items-center space-x-1 px-2 py-1 bg-gray-800 text-white text-xs rounded hover:bg-gray-700 transition-colors"
        >
          {isDarkTheme ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
          <span>{isDarkTheme ? 'Claro' : 'Escuro'}</span>
        </button>
        
        {showCopyButton && (
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-2 py-1 bg-gray-800 text-white text-xs rounded hover:bg-gray-700 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                <span>Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copiar</span>
              </>
            )}
          </button>
        )}
      </div>
      
      <Editor
        height={height}
        defaultLanguage={language}
        value={value || ''}
        onChange={(val) => onChange?.(val || '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          theme: isDarkTheme ? 'vs-dark' : 'vs-light',
          fontSize: 14,
          wordWrap: 'on',
          placeholder: placeholder
        }}
      />
    </div>
  );
}
