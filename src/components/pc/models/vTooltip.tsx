'use client';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface VTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  delayDuration?: number;
  disabled?: boolean;
}

const VTooltip = ({ children, content, delayDuration = 300, disabled = false }: VTooltipProps) => {
  if (disabled) {
    return <>{children}</>;
  }
  return (
    <TooltipProvider>
      <Tooltip delayDuration={delayDuration}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent className="bg-slate-800 text-white">
          <div className="text-sm max-w-[80vw]">{content}</div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default VTooltip;
