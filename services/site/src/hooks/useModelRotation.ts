/**
 * @file services/site/src/hooks/useModelRotation.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

"use client";

import { useEffect, useState, useCallback } from "react";

/** GoModel — documented for Open MAGO Kit API/type reference. */
export interface GoModel {
  id: string;
  name: string;
  requests: number;
  allowance: number;
  featured?: boolean;
  fresh?: boolean;
  limitedTime?: boolean;
  regions?: boolean;
}

// Free models that support rotation when quota is exhausted
const FREE_MODELS: GoModel[] = [
  { id: "beam-free", name: "Beam Free", requests: Infinity, allowance: Infinity, featured: true, limitedTime: true },
  { id: "iceman-contributor-free", name: "Iceman Contributor Free", requests: Infinity, allowance: Infinity, limitedTime: true },
  { id: "hy4-flash-free", name: "Hy4 flash Free", requests: Infinity, allowance: Infinity, featured: true, fresh: true },
  { id: "hungerg-free", name: "Hungerg Free", requests: Infinity, allowance: Infinity },
];

let modelIndex = 0;

/** useModelRotation — documented for Open MAGO Kit API/type reference. */
export function useModelRotation(
  initialModelId: string = "beam-free"
): {
  currentModelId: string;
  currentModel: GoModel | null;
  rotateModel: () => void;
  setModel: (id: string) => void;
  isExhausted: boolean;
} {
  const [currentId, setCurrentId] = useState(initialModelId);
  const [isExhausted, setIsExhausted] = useState(false);

  // Find current model
  const currentModel = FREE_MODELS.find((m) => m.id === currentId) || null;

  // Rotate to next free model
  const rotateModel = useCallback(() => {
    if (FREE_MODELS.length === 0) return;

    modelIndex = (modelIndex + 1) % FREE_MODELS.length;
    const newId = FREE_MODELS[modelIndex].id;
    setCurrentId(newId);
    setIsExhausted(false);
  }, []);

  // Set model explicitly
  const setModel = useCallback((id: string) => {
    modelIndex = FREE_MODELS.findIndex((m) => m.id === id);
    if (modelIndex === -1) {
      modelIndex = 0;
    }
    setCurrentId(id);
    setIsExhausted(false);
  }, []);

  return {
    currentModelId: currentId,
    currentModel,
    rotateModel,
    setModel,
    isExhausted,
  };
}

/** export — documented for Open MAGO Kit API/type reference. */
export { FREE_MODELS };