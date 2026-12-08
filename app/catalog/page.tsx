import { Suspense } from "react";
import Catalog from "@shared/components/catalog/Catalog";
import { Spinner } from "@shared/ui/spinner";

export default function CatalogPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center p-12" role="status" aria-label="Завантаження">
        <Spinner />
      </div>
    }>
      <Catalog />
    </Suspense>
  );
}
