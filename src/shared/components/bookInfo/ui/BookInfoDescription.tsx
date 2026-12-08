"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { Card, CardContent } from "@shared/ui/card";

const MarkdownPreview = dynamic(() => import("@uiw/react-markdown-preview"), {
  ssr: false,
});

interface Props {
  description: string;
}

const COLLAPSED_HEIGHT = 280;

export function BookInfoDescription({ description }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);

  const [isExpanded, setIsExpanded] = useState(false);

  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = contentRef.current;

    if (!element) {
      return;
    }

    const checkOverflow = () => {
      setIsOverflowing(element.scrollHeight > COLLAPSED_HEIGHT);
    };

    const timeoutId = window.setTimeout(checkOverflow, 0);

    const observer = new ResizeObserver(checkOverflow);

    observer.observe(element);

    return () => {
      window.clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [description]);

  if (!description) {
    return (
      <Card className="rounded-3xl border-0 shadow-sm">
        <CardContent className="p-5">
          <h2 className="text-lg font-semibold">Опис</h2>

          <p className="mt-3 leading-7 text-muted-foreground">
            Опис відсутній.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-3xl border-0 shadow-sm">
      <CardContent className="p-5">
        <h2 className="text-lg font-semibold">Опис</h2>

        <div className="mt-3">
          <div
            ref={contentRef}
            className="relative overflow-hidden transition-[max-height] duration-300"
            style={{
              maxHeight: isExpanded ? "none" : `${COLLAPSED_HEIGHT}px`,
            }}
          >
            <div className="text-sm leading-7 text-muted-foreground md:text-base">
              <MarkdownPreview
                source={description}
                wrapperElement={{
                  "data-color-mode": "light",
                }}
                style={{
                  backgroundColor: "transparent",
                  color: "inherit",
                }}
              />
            </div>

            {!isExpanded && isOverflowing && (
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
            )}
          </div>

          {isOverflowing && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="text-sm font-medium text-foreground transition hover:opacity-60"
              >
                {isExpanded ? "Згорнути" : "Детальніше"}
              </button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
