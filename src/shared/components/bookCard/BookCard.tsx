"use client";

import Image from "next/image";
import { Star } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";
import { Button } from "@shared/ui/button";

import { BookBadges } from "./BookBadges";
import { Badge } from "@shared/ui/badge";
import type { BadgeType } from "./BookBadges";

type BookCardProps = {
  title: string;
  author: string;
  image: string;
  price: number;
  oldPrice?: number;
  rating?: number;
  badges?: BadgeType[];
  isRatingVisible?: boolean;
};

export function BookCard({
  title,
  author,
  image,
  price,
  oldPrice,
  rating,
  badges = [],
  isRatingVisible = false,
}: BookCardProps) {
  const discountPercent = oldPrice
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : null;

  return (
    <Card className="group overflow-hidden rounded-3xl border-0  shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <CardContent className="p-0">
        {/* IMAGE */}
        <div className="relative">
          <div className="relative aspect-[3/3.4] overflow-hidden bg-neutral-100">
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          </div>

          {/* BADGES */}
          <BookBadges
            badges={badges}
            oldPrice={oldPrice}
            className="absolute left-3 top-3 flex-col"
          />
        </div>

        {/* CONTENT */}
        <div className="space-y-3 p-4">
          {/* RATING */}
          {isRatingVisible && rating && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />

              <span className="text-sm font-medium">{rating}</span>
            </div>
          )}

          {/* TITLE */}
          <div>
            <h3 className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 md:text-base">
              {title}
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">{author}</p>
          </div>

          {/* PRICE */}
          <div className="flex items-end gap-2">
            <span className="text-xl font-bold">₴{price}</span>

            {oldPrice && (
              <span className="text-sm text-muted-foreground line-through">
                ₴{oldPrice}
                {/* DISCOUNT BADGE */}
                {discountPercent && (
                  <Badge className="w-fit bg-red-500 ml-2 rounded-full px-3 py-1 text-[11px] font-bold text-white hover:bg-black">
                    -{discountPercent}%
                  </Badge>
                )}
              </span>
            )}
          </div>

          {/* BUTTON */}
          <Button className="h-11 w-full rounded-2xl">Купити</Button>
        </div>
      </CardContent>
    </Card>
  );
}
