import { useState } from 'react';
import { useWorkflowStore } from '@/react-app/store/workflow';
import PromptInteraction from './PromptInteraction';
import CodeEditor from './CodeEditor';
import { ArrowRight, CheckCircle, RefreshCw, Shield, Eye } from 'lucide-react';
import { showSuccessToast, showInfoToast } from '@/react-app/lib/toast';

export default function ReviewPhase() {
  const { currentSession, addPromptExecution, completeStep, setCurrentPhase, setRefinementFeedback } = useWorkflowStore();
  const [currentStep, setCurrentStep] = useState<'code_review' | 'security_review' | 'completed' | 'refinement'>('code_review');
  const [codeReviewResult, setCodeReviewResult] = useState('');
  const [securityReviewResult, setSecurityReviewResult] = useState('');
  

  if (!currentSession) return null;

  // Get implemented code from previous step
  const implementedCode = currentSession.codeFiles.map(file => 
    `// ${file.path}\n${file.content}`
  ).join('\n\n') || 'Nenhum código implementado encontrado';

  const handleCodeReviewComplete = (response: string, humanNotes: string) => {
    addPromptExecution({
      stepId: 'review',
      persona: { id: 'reviewer', name: 'Revisor', role: 'Revisor', description: '', promptTemplate: '' },
      prompt: 'Prompt do revisor',
      response,
      humanNotes
    });
    
    setCodeReviewResult(response);
    setCurrentStep('security_review');
  };

  const handleSecurityReviewComplete = (response: string, humanNotes: string) => {
    addPromptExecution({
      stepId: 'review',
      persona: { id: 'security_analyst', name: 'Analista de Segurança', role: 'Analista de Segurança', description: '', promptTemplate: '' },
      prompt: 'Prompt do analista de segurança',
      response,
      humanNotes
    });
    
    setSecurityReviewResult(response);
    setCurrentStep('completed');
  };

  const handleSendForRefinement = () => {
    // Compile feedback from both reviewers
    const compiledFeedback = `# Feedback do Revisor de Código:\n${codeReviewResult}\n\n# Feedback do Analista de Segurança:\n${securityReviewResult}`;
    
    setRefinementFeedback(compiledFeedback);
    setCurrentStep('refinement');
    
    showInfoToast('Feedback compilado - redirecionando para refinamento');
    
    // Small delay for user feedback before navigation
    setTimeout(() => {
      setCurrentPhase('implementation');
    }, 1500);
  };

  const handleFinishReview = () => {
    completeStep('review');
    setCurrentPhase('validation');
    showSuccessToast('Revisão aprovada! Prosseguindo para validação.');
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'code_review': return 'Revisão de Código';
      case 'security_review': return 'Análise de Segurança';
      case 'completed': return 'Revisão Concluída';
      case 'refinement': return 'Enviando para Refinamento';
      default: return 'Revisão';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'code_review': return 'Revisão detalhada da qualidade, legibilidade e melhores práticas do código.';
      case 'security_review': return 'Análise de vulnerabilidades e aspectos de segurança do código implementado.';
      case 'completed': return 'Ambas as revisões foram concluídas. Aprove ou envie para refinamento.';
      case 'refinement': return 'Compilando feedback para refinamento na fase de implementação.';
      default: return '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Fase de Revisão - Análise por Múltiplos Especialistas
        </h2>
        <p className="text-gray-600 mb-4">
          O código implementado será analisado por especialistas em qualidade e segurança.
        </p>
        
        {/* Progress Steps */}
        <div className="flex items-center space-x-4 mb-6">
          <div className={`flex items-center space-x-2 ${currentStep === 'code_review' ? 'text-blue-600' : codeReviewResult ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${codeReviewResult ? 'bg-green-500 text-white' : currentStep === 'code_review' ? 'bg-blue-500 text-white' : 'bg-gray-300'}`}>
              {codeReviewResult ? <CheckCircle className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </div>
            <span className="font-medium">Revisor de Código</span>
          </div>
          
          <ArrowRight className="w-4 h-4 text-gray-400" />
          
          <div className={`flex items-center space-x-2 ${currentStep === 'security_review' ? 'text-blue-600' : securityReviewResult ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${securityReviewResult ? 'bg-green-500 text-white' : currentStep === 'security_review' ? 'bg-blue-500 text-white' : 'bg-gray-300'}`}>
              {securityReviewResult ? <CheckCircle className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
            </div>
            <span className="font-medium">Analista de Segurança</span>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 className="font-semibold text-blue-900">{getStepTitle()}</h3>
          <p className="text-blue-700 text-sm mt-1">{getStepDescription()}</p>
        </div>
      </div>

      {/* Implemented Code Display */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Código Implementado
        </h3>
        <CodeEditor
          value={implementedCode}
          readOnly
          showCopyButton
          height="300px"
        />
      </div>

      {/* Current Step Content */}
      {currentStep === 'code_review' && (
        <PromptInteraction
          personaId="reviewer"
          stepId="review"
          onComplete={handleCodeReviewComplete}
          additionalContext={{
            implementedCode: implementedCode,
            originalCode: currentSession.targetCode
          }}
        />
      )}

      {currentStep === 'security_review' && (
        <PromptInteraction
          personaId="security_analyst"
          stepId="review"
          onComplete={handleSecurityReviewComplete}
          additionalContext={{
            implementedCode: implementedCode,
            originalCode: currentSession.targetCode
          }}
        />
      )}

      {currentStep === 'completed' && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            Resultados da Revisão
          </h3>
          
          {/* Code Review Results */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-800 mb-2 flex items-center space-x-2">
              <Eye className="w-5 h-5 text-blue-600" />
              <span>Revisão de Código</span>
            </h4>
            <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-800">{codeReviewResult}</pre>
            </div>
          </div>

          {/* Security Review Results */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-800 mb-2 flex items-center space-x-2">
              <Shield className="w-5 h-5 text-green-600" />
              <span>Análise de Segurança</span>
            </h4>
            <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-800">{securityReviewResult}</pre>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={handleSendForRefinement}
              className="flex items-center space-x-2 px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-md"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Enviar para Refinamento</span>
            </button>
            <button
              onClick={handleFinishReview}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
            >
              Aprovar e Continuar
            </button>
          </div>
        </div>
      )}

      {currentStep === 'refinement' && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="text-center py-8">
            <RefreshCw className="w-12 h-12 text-orange-500 mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Enviando para Refinamento
            </h3>
            <p className="text-gray-600">
              O feedback das revisões foi compilado e enviado para a fase de implementação.
              Você será redirecionado automaticamente.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
