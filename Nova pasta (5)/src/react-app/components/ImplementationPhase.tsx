import { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/react-app/store/workflow';
import PromptInteraction from './PromptInteraction';
import CodeEditor from './CodeEditor';
import DiffViewer from './DiffViewer';
import { Plus, X, FileCode, Split } from 'lucide-react';
import { showSuccessToast, showInfoToast } from '@/react-app/lib/toast';

interface CodeFile {
  name: string;
  content: string;
  isNew: boolean;
}

export default function ImplementationPhase() {
  const { currentSession, addPromptExecution, completeStep, setCurrentPhase, updateSession, parseMultipleFiles } = useWorkflowStore();
  const [codeFiles, setCodeFiles] = useState<CodeFile[]>([{ name: 'main.ts', content: '', isNew: false }]);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [implementationComplete, setImplementationComplete] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [isRefining, setIsRefining] = useState(false);

  useEffect(() => {
    if (currentSession?.refinementFeedback) {
      setIsRefining(true);
      showInfoToast('Modo de refinamento ativo - aplique o feedback de revisão');
    }
  }, [currentSession?.refinementFeedback]);

  if (!currentSession) return null;

  // Get the final analysis plan from previous step (from state or prompts)
  const finalAnalysisPlan = currentSession.analysisResult || 
    currentSession.prompts.filter(p => p.stepId === 'analysis')[currentSession.prompts.filter(p => p.stepId === 'analysis').length - 1]?.response || 
    'Nenhum plano de análise encontrado';

  const handleImplementationComplete = (response: string, humanNotes: string) => {
    const personaId = isRefining ? 'implementer_refine' : 'implementer';
    const personaName = isRefining ? 'Implementador - Refinamento' : 'Implementador';
    
    addPromptExecution({
      stepId: 'implementation',
      persona: { id: personaId, name: personaName, role: 'Implementador', description: '', promptTemplate: '' },
      prompt: isRefining ? 'Prompt de refinamento' : 'Prompt do implementador',
      response,
      humanNotes
    });

    // Parse the response for multiple files
    parseMultipleFiles(response);
    
    // Update local state from session state
    const sessionFiles = currentSession.codeFiles.map(file => ({
      name: file.path,
      content: file.content,
      isNew: file.isNew
    }));
    
    if (sessionFiles.length > 0) {
      setCodeFiles(sessionFiles);
    }

    setImplementationComplete(true);
    
    if (isRefining) {
      showSuccessToast('Código refinado com sucesso!');
      setIsRefining(false);
      // Clear refinement feedback
      updateSession(currentSession.id, { refinementFeedback: undefined });
    } else {
      showSuccessToast('Implementação concluída!');
    }
  };

  const addNewFile = () => {
    const fileName = prompt('Nome do novo arquivo:');
    if (fileName) {
      setCodeFiles([...codeFiles, { name: fileName, content: '', isNew: true }]);
      setActiveFileIndex(codeFiles.length);
    }
  };

  const removeFile = (index: number) => {
    if (codeFiles.length > 1) {
      const newFiles = codeFiles.filter((_, i) => i !== index);
      setCodeFiles(newFiles);
      if (activeFileIndex >= index && activeFileIndex > 0) {
        setActiveFileIndex(activeFileIndex - 1);
      }
    }
  };

  const updateFileContent = (content: string) => {
    const updatedFiles = [...codeFiles];
    updatedFiles[activeFileIndex].content = content;
    setCodeFiles(updatedFiles);
  };

  const handleFinishImplementation = () => {
    completeStep('implementation');
    setCurrentPhase('review');
    showSuccessToast('Prosseguindo para fase de revisão!');
  };

  const activeFile = codeFiles[activeFileIndex];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
        {/* Left Panel - Context and Plan */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6 h-full overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Contexto da Implementação
            </h2>
            
            {/* Analysis Plan */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Plano de Implementação Final
              </h3>
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-64 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-800">{finalAnalysisPlan}</pre>
              </div>
            </div>

            {/* Original Code */}
            {currentSession.targetCode && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Código Original
                </h3>
                <CodeEditor
                  value={currentSession.targetCode}
                  readOnly
                  showCopyButton
                  height="300px"
                />
              </div>
            )}

            {/* Context Code */}
            {currentSession.contextCode && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Código de Contexto
                </h3>
                <CodeEditor
                  value={currentSession.contextCode}
                  readOnly
                  showCopyButton
                  height="200px"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Implementation */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Implementação do Código
              </h2>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowDiff(!showDiff)}
                  className="flex items-center space-x-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm"
                >
                  <Split className="w-4 h-4" />
                  <span>{showDiff ? 'Ocultar Diff' : 'Ver Diff'}</span>
                </button>
              </div>
            </div>

            {!implementationComplete ? (
              <div className="flex-1">
                <PromptInteraction
                  personaId="implementer"
                  stepId="implementation"
                  onComplete={handleImplementationComplete}
                  additionalContext={{
                    implementationPlan: finalAnalysisPlan
                  }}
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                {/* File Tabs */}
                <div className="flex items-center space-x-1 mb-4 border-b border-gray-200">
                  {codeFiles.map((file, index) => (
                    <div key={index} className="flex items-center">
                      <button
                        onClick={() => setActiveFileIndex(index)}
                        className={`flex items-center space-x-2 px-3 py-2 text-sm rounded-t-md ${
                          index === activeFileIndex
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <FileCode className="w-4 h-4" />
                        <span>{file.name}</span>
                        {codeFiles.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFile(index);
                            }}
                            className="ml-1 hover:bg-red-500 hover:text-white rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </button>
                    </div>
                  ))}
                  
                  <button
                    onClick={addNewFile}
                    className="flex items-center space-x-1 px-2 py-2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Novo Arquivo</span>
                  </button>
                </div>

                {/* Code Editor or Diff Viewer */}
                <div className="flex-1">
                  {showDiff && currentSession.targetCode && activeFile.content ? (
                    <DiffViewer
                      originalCode={currentSession.targetCode}
                      newCode={activeFile.content}
                      fileName={activeFile.name}
                      className="h-full"
                    />
                  ) : (
                    <CodeEditor
                      value={activeFile.content}
                      onChange={updateFileContent}
                      height="100%"
                      placeholder={`Código do arquivo ${activeFile.name}...`}
                    />
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3 mt-4 pt-4 border-t">
                  <button
                    onClick={handleFinishImplementation}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
                  >
                    Prosseguir para Revisão
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
