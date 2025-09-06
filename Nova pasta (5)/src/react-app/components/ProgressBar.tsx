import { WorkflowStep, WorkflowPhase } from '@/shared/types';
import { CheckCircle, Circle, Clock } from 'lucide-react';

interface ProgressBarProps {
  steps: WorkflowStep[];
  currentPhase: WorkflowPhase;
}

export default function ProgressBar({ steps, currentPhase }: ProgressBarProps) {
  const getStepStatus = (step: WorkflowStep) => {
    if (step.completed) return 'completed';
    if (step.phase === currentPhase) return 'current';
    return 'pending';
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'current':
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStepClasses = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'current':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-600';
    }
  };

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-6 py-4">
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progresso da Tarefa</span>
            <span>{completedSteps} de {steps.length} etapas concluídas</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="flex flex-wrap gap-3">
          {steps.map((step) => {
            const status = getStepStatus(step);
            return (
              <div
                key={step.id}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 ${getStepClasses(status)}`}
              >
                {getStepIcon(status)}
                <div>
                  <div className="font-medium text-sm">{step.title}</div>
                  <div className="text-xs opacity-75">{step.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
