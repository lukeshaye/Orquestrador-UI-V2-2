import { useState, useEffect } from 'react';
import { useWorkflowStore } from '@/react-app/store/workflow';
import { formatDate, downloadFile } from '@/react-app/lib/utils';
import { generateTaskPackageZip } from '@/react-app/lib/zip';
import { FileText, Package, CheckCircle, Home } from 'lucide-react';
import { useNavigate } from 'react-router';
import { showSuccessToast, showLoadingToast } from '@/react-app/lib/toast';

export default function ConsolidationPhase() {
  const navigate = useNavigate();
  const { currentSession, completeStep, updateSession } = useWorkflowStore();
  const [taskLog, setTaskLog] = useState('');
  const [isGeneratingLog, setIsGeneratingLog] = useState(false);

  useEffect(() => {
    if (currentSession) {
      generateTaskLog();
    }
  }, [currentSession]);

  if (!currentSession) return null;

  const generateTaskLog = () => {
    setIsGeneratingLog(true);
    
    const log = `# Log da Tarefa - ${currentSession.title}

## Informações Gerais
- **Título:** ${currentSession.title}
- **Tipo de Workflow:** ${currentSession.workflowType.replace('_', ' ')}
- **Data de Criação:** ${formatDate(currentSession.createdAt)}
- **Data de Conclusão:** ${formatDate(new Date())}
- **Status:** ${currentSession.isCompleted ? 'Concluída' : 'Em Andamento'}

## Objetivo
${currentSession.objective}

## Código Original
\`\`\`typescript
${currentSession.targetCode || 'Nenhum código original fornecido'}
\`\`\`

## Código de Contexto
\`\`\`typescript
${currentSession.contextCode || 'Nenhum código de contexto fornecido'}
\`\`\`

## Base de Conhecimento
${currentSession.knowledgeBase || 'Nenhuma base de conhecimento fornecida'}

## Processo de Desenvolvimento

### Prompts e Respostas das IAs
${currentSession.prompts.map((prompt, index) => `
#### ${index + 1}. ${prompt.persona.name} - ${prompt.stepId}
**Data:** ${formatDate(prompt.timestamp)}

**Prompt:**
\`\`\`
${prompt.prompt.substring(0, 500)}...
\`\`\`

**Resposta:**
\`\`\`
${prompt.response}
\`\`\`

**Notas do Orquestrador:**
${prompt.humanNotes || 'Nenhuma nota adicionada'}

---
`).join('')}

## Código Final Implementado
${currentSession.codeFiles.map(file => `
### ${file.path}
\`\`\`typescript
${file.content}
\`\`\`
`).join('')}

## Resultado da Validação
${currentSession.validationResult || 'Validação não realizada'}

## Resumo Executivo
- **Etapas Concluídas:** ${currentSession.steps.filter(s => s.completed).length}/${currentSession.steps.length}
- **Total de Interações com IA:** ${currentSession.prompts.length}
- **Arquivos Gerados:** ${currentSession.codeFiles.length}

## Lições Aprendidas
- Este log pode ser usado como base de conhecimento para tarefas similares
- As interações documentadas mostram o processo de pensamento das IAs especialistas
- O código final representa o resultado da colaboração homem-máquina estruturada

---
*Gerado automaticamente pelo Orquestrador UI V2 em ${formatDate(new Date())}*
`;

    setTaskLog(log);
    setIsGeneratingLog(false);
  };

  const handleDownloadLog = () => {
    const fileName = `Log_Tarefa_${currentSession.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.md`;
    downloadFile(taskLog, fileName, 'text/markdown');
    showSuccessToast('Log da tarefa baixado com sucesso!');
  };

  const handleDownloadPackage = async () => {
    showLoadingToast('Gerando pacote completo...');
    
    try {
      const zipBlob = await generateTaskPackageZip(currentSession);
      const fileName = `Pacote_Completo_${currentSession.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.zip`;
      
      // Create download link
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showSuccessToast('Pacote completo baixado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar pacote:', error);
      showSuccessToast('Erro ao gerar pacote. Tentando novamente...');
    }
  };

  const handleFinishTask = () => {
    updateSession(currentSession.id, { isCompleted: true });
    completeStep('consolidation');
    showSuccessToast('Tarefa finalizada com sucesso!');
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Consolidação e Exportação
        </h2>
        <p className="text-gray-600 mb-4">
          Tarefa concluída! Revise o log gerado e exporte os resultados.
        </p>
        
        <div className="flex items-center space-x-2 text-green-600">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">Tarefa concluída com sucesso!</span>
        </div>
      </div>

      {/* Task Summary */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Resumo da Tarefa
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {currentSession.steps.filter(s => s.completed).length}
            </div>
            <div className="text-sm text-gray-600">Etapas Concluídas</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {currentSession.prompts.length}
            </div>
            <div className="text-sm text-gray-600">Interações com IA</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {currentSession.codeFiles.length}
            </div>
            <div className="text-sm text-gray-600">Arquivos Gerados</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {Math.round((new Date().getTime() - currentSession.createdAt.getTime()) / (1000 * 60))}min
            </div>
            <div className="text-sm text-gray-600">Tempo Total</div>
          </div>
        </div>
      </div>

      {/* Generated Log */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Log da Tarefa Gerado
        </h3>
        
        {isGeneratingLog ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Gerando log da tarefa...</p>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-96 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-800">{taskLog}</pre>
          </div>
        )}
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Opções de Exportação
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <button
            onClick={handleDownloadLog}
            disabled={isGeneratingLog}
            className="flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-50"
          >
            <FileText className="w-6 h-6 text-blue-600" />
            <div className="text-center">
              <div className="font-medium text-gray-900">Baixar Log (.md)</div>
              <div className="text-sm text-gray-600">Arquivo Markdown com todo o processo</div>
            </div>
          </button>
          
          <button
            onClick={handleDownloadPackage}
            disabled={isGeneratingLog}
            className="flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors disabled:opacity-50"
          >
            <Package className="w-6 h-6 text-green-600" />
            <div className="text-center">
              <div className="font-medium text-gray-900">Pacote Completo (.zip)</div>
              <div className="text-sm text-gray-600">Logs, prompts, respostas e código</div>
            </div>
          </button>
        </div>

        {/* Final Actions */}
        <div className="flex justify-between pt-6 border-t">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md"
          >
            <Home className="w-4 h-4" />
            <span>Voltar ao Início</span>
          </button>
          
          <button
            onClick={handleFinishTask}
            className="flex items-center space-x-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Finalizar Tarefa</span>
          </button>
        </div>
      </div>
    </div>
  );
}
