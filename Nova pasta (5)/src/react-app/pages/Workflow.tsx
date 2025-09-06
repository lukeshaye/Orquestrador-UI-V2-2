import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useWorkflowStore } from '@/react-app/store/workflow';
import ProgressBar from '@/react-app/components/ProgressBar';
import AnalysisPhase from '@/react-app/components/AnalysisPhase';
import ImplementationPhase from '@/react-app/components/ImplementationPhase';
import ReviewPhase from '@/react-app/components/ReviewPhase';
import ValidationPhase from '@/react-app/components/ValidationPhase';
import ConsolidationPhase from '@/react-app/components/ConsolidationPhase';
import { ArrowLeft, Home } from 'lucide-react';

export default function Workflow() {
  const navigate = useNavigate();
  const { currentSession } = useWorkflowStore();

  useEffect(() => {
    if (!currentSession) {
      navigate('/');
    }
  }, [currentSession, navigate]);

  if (!currentSession) {
    return null;
  }

  const getCurrentStepContent = () => {
    switch (currentSession.currentPhase) {
      case 'setup':
        return (
          <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Preparação e Contexto
              </h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Título</h3>
                  <p className="text-gray-600">{currentSession.title}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Objetivo</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{currentSession.objective}</p>
                </div>
                
                {currentSession.targetCode && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Código Alvo</h3>
                    <pre className="bg-gray-50 p-4 rounded-md text-sm overflow-x-auto border">
                      <code>{currentSession.targetCode}</code>
                    </pre>
                  </div>
                )}
                
                {currentSession.contextCode && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Código de Contexto</h3>
                    <pre className="bg-gray-50 p-4 rounded-md text-sm overflow-x-auto border">
                      <code>{currentSession.contextCode}</code>
                    </pre>
                  </div>
                )}
                
                {currentSession.knowledgeBase && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Base de Conhecimento</h3>
                    <div className="bg-gray-50 p-4 rounded-md border">
                      <p className="text-gray-600 whitespace-pre-wrap">{currentSession.knowledgeBase}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-end pt-6 border-t">
                  <button
                    onClick={() => {
                      useWorkflowStore.getState().completeStep('setup');
                      const nextPhase = currentSession.steps.find(step => !step.completed && step.id !== 'setup')?.phase;
                      if (nextPhase) {
                        useWorkflowStore.getState().setCurrentPhase(nextPhase);
                      }
                    }}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                  >
                    Continuar para Próxima Etapa
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'analysis':
        return <AnalysisPhase />;
      
      case 'implementation':
        return <ImplementationPhase />;
      
      case 'review':
        return <ReviewPhase />;
      
      case 'validation':
        return <ValidationPhase />;
      
      case 'consolidation':
        return <ConsolidationPhase />;
      
      default:
        return (
          <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {currentSession.steps.find(s => s.phase === currentSession.currentPhase)?.title}
              </h2>
              
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">
                  Fase não implementada: {currentSession.currentPhase}
                </p>
                <p className="text-sm text-gray-500">
                  Entre em contato com o suporte se este erro persistir.
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar</span>
            </button>
            <div className="h-6 w-px bg-gray-300" />
            <h1 className="text-xl font-semibold text-gray-900">
              {currentSession.title}
            </h1>
          </div>
          
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <Home className="w-5 h-5" />
            <span>Início</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <ProgressBar 
        steps={currentSession.steps} 
        currentPhase={currentSession.currentPhase} 
      />

      {/* Main Content */}
      <div className="py-8">
        {getCurrentStepContent()}
      </div>
    </div>
  );
}
