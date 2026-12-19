"use client";

import { useState } from "react";
import type { CatalogItem, CatalogLevel } from "../types";
import { AddItemDialog } from "./add-item-dialog";
import { CatalogPanel } from "./catalog-panel";

export function TypesManagement() {
  const [modal, setModal] = useState<{ level: CatalogLevel; item: CatalogItem | null } | null>(null);

  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <CatalogPanel
          level="types"
          onAdd={() => setModal({ level: "types", item: null })}
          onEdit={(item) => setModal({ level: "types", item })}
        />
        <CatalogPanel
          level="categories"
          onAdd={() => setModal({ level: "categories", item: null })}
          onEdit={(item) => setModal({ level: "categories", item })}
        />
        <CatalogPanel
          level="sub-categories"
          onAdd={() => setModal({ level: "sub-categories", item: null })}
          onEdit={(item) => setModal({ level: "sub-categories", item })}
        />
      </div>

      <AddItemDialog
        level={modal?.level ?? null}
        editingItem={modal?.item ?? null}
        onClose={() => setModal(null)}
      />
    </>
  );
}