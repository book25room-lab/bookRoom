import { TooltipProvider as TooltipProviderPrimitive } from "@shared/ui/tooltip";

type Props = {
  children: React.ReactNode;
};

export const TooltipProvider: React.FC<Props> = ({ children }) => {
  return <TooltipProviderPrimitive>{children}</TooltipProviderPrimitive>;
};
