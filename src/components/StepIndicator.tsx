
import React from "react";
import { Check, CircleDashed } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div 
            className={cn(
              "flex items-center gap-2",
              onStepClick && index < currentStep && "cursor-pointer",
            )}
            onClick={() => onStepClick && index < currentStep && onStepClick(index)}
          >
            <div
              className={cn(
                "flex items-center justify-center h-8 w-8 rounded-full border-2",
                index < currentStep
                  ? "bg-primary border-primary text-white"
                  : index === currentStep
                  ? "border-primary text-primary"
                  : "border-gray-300 text-gray-400"
              )}
            >
              {index < currentStep ? (
                <Check size={16} />
              ) : index > currentStep ? (
                <CircleDashed size={16} />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>
            <span
              className={cn(
                "text-sm font-medium",
                index <= currentStep ? "text-primary" : "text-gray-400"
              )}
            >
              {step}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "flex-1 h-0.5 min-w-[20px] max-w-[80px]",
                index < currentStep ? "bg-primary" : "bg-gray-200"
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
