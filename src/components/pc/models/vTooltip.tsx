'use client';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface VTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  delayDuration?: number;
}

const VTooltip = ({ children, content, delayDuration = 300 }: VTooltipProps) => {
  return (
    <TooltipProvider>
      <Tooltip delayDuration={delayDuration}>
        <TooltipTrigger asChild>
          {children}
        </TooltipTrigger>
        <TooltipContent className="bg-slate-800 text-white">
          <p className="text-sm max-w-[80vw]">{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export default VTooltip;