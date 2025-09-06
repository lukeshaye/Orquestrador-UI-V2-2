import { WorkflowType } from '@/shared/types';
import { Code2, FileText, Bug, Eye } from 'lucide-react';

interface WorkflowSelectorProps {
  selectedWorkflow: WorkflowType | null;
  onSelectWorkflow: (workflow: WorkflowType) => void;
}

const workflows = [
  {
    type: 'refactoring' as WorkflowType,
    title: 'Refatoração Completa',
    description: 'Análise, implementação, revisão e validação completa',
    icon: Code2,
    color: 'bg-blue-500',
    steps: ['Análise', 'Implementação', 'Revisão', 'Validação', 'Consolidação']
  },
  {
    type: 'new_code' as WorkflowType,
    title: 'Gerar Novo Código',
    description: 'Criação de novos arquivos do zero',
    icon: FileText,
    color: 'bg-green-500',
    steps: ['Implementação', 'Revisão', 'Consolidação']
  },
  {
    type: 'bug_fix' as WorkflowType,
    title: 'Correção de Bug',
    description: 'Análise do problema e implementação da correção',
    icon: Bug,
    color: 'bg-red-500',
    steps: ['Análise', 'Correção', 'Validação', 'Consolidação']
  },
  {
    type: 'review_only' as WorkflowType,
    title: 'Apenas Revisão',
    description: 'Revisão detalhada de código existente',
    icon: Eye,
    color: 'bg-purple-500',
    steps: ['Revisão', 'Consolidação']
  }
];

export default function WorkflowSelector({ selectedWorkflow, onSelectWorkflow }: WorkflowSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Escolha o Tipo de Fluxo de Trabalho
        </h2>
        <p className="text-gray-600">
          Selecione o modelo que melhor se adequa à sua tarefa
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {workflows.map((workflow) => {
          const Icon = workflow.icon;
          const isSelected = selectedWorkflow === workflow.type;

          return (
            <div
              key={workflow.type}
              onClick={() => onSelectWorkflow(workflow.type)}
              className={`
                relative cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 hover:shadow-lg
                ${isSelected 
                  ? 'border-blue-500 bg-blue-50 shadow-md' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
                }
              `}
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-lg ${workflow.color} text-white flex-shrink-0`}>
                  <Icon className="w-6 h-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {workflow.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {workflow.description}
                  </p>
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">Etapas incluídas:</h4>
                    <div className="flex flex-wrap gap-2">
                      {workflow.steps.map((step, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {isSelected && (
                <div className="absolute top-4 right-4">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
