import Image from "next/image";

import { Card, CardContent } from "@shared/ui/card";

interface Props {
  image: string;
  title: string;
}

export function BookInfoImage({ image, title }: Props) {
  return (
    <Card className="overflow-hidden rounded-3xl border-0 shadow-md">
      <CardContent className="p-0">
        <div className="relative aspect-[3/4] w-full bg-neutral-100">
          {image ? (
            <Image
              src={image}
              alt={title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-900 via-neutral-700 to-neutral-400 p-8 text-center text-xl font-semibold text-white">
              {title}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
