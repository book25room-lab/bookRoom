"use client";

import { Minus, Plus } from "lucide-react";

import { Button } from "@shared/ui/button";

interface QuantitySelectorProps {
  value: number;
  max?: number;
  onChange: (value: number) => void;
  onLimitReached?: () => void;
}

export function QuantitySelector({
  value,
  max,
  onChange,
  onLimitReached,
}: QuantitySelectorProps) {
  const isAtLimit = max !== undefined && value >= max;

  return (
    <div className="flex items-center overflow-hidden rounded-2xl border bg-muted/30">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-none"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="h-4 w-4" />
      </Button>

      <div className="flex h-10 min-w-[48px] items-center justify-center text-sm font-semibold">
        {value}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-none"
        disabled={isAtLimit}
        onClick={() => {
          if (isAtLimit) {
            onLimitReached?.();
            return;
          }

          onChange(value + 1);
        }}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
