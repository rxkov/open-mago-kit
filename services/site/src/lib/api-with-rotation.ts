/**
 * @file services/site/src/lib/api-with-rotation.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { FREE_MODELS } from "../hooks/useModelRotation";
import type { GoModel } from "../hooks/useModelRotation";
/** ApiResponse — documented for Open MAGO Kit API/type reference. */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
}

/**
 * Makes a POST request to the OpenCode API with model rotation on 429.
 * When quota is exhausted (429), automatically rotates to the next free model.
 */
export async function postWithModelRotation(
  endpoint: string,
  body: {
    model: string;
    messages: { role: string; content: string }[];
    max_tokens?: number;
  },
  options: { baseUrl?: string; timeout?: number } = {}
): Promise<ApiResponse> {
  const { baseUrl = "https://opencode.ai", timeout = 30000 } = options;

  // Start with the current model from the FREE_MODELS list
  let currentModelIndex = 0;
  for (let i = 0; i < FREE_MODELS.length; i++) {
    if (FREE_MODELS[i].id === body.model) {
      currentModelIndex = i;
      break;
    }
  }

  // Try each model, rotating on 429
  for (let attempt = 0; attempt < FREE_MODELS.length; attempt++) {
    const modelIndex = (currentModelIndex + attempt) % FREE_MODELS.length;
    const model = FREE_MODELS[modelIndex];
    const requestBody = {
      ...body,
      model: model.id,
    };

    try {
      const response = await fetch(`${baseUrl}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer any",
          "User-Agent": "opencode-web",
          "Accept": "application/json",
        },
        body: JSON.stringify(requestBody),
        timeout,
      });

      const data = await response.json();

      if (response.status === 429) {
        // Quota exhausted - rotate to next model and retry
        // The loop will increment attempt and try the next model
        continue;
      }

      if (response.status >= 500) {
        // Server error - don't rotate, retry with same model
        continue;
      }

      if (!response.ok) {
        return {
          success: false,
          error: data.error?.message || `HTTP ${response.status}`,
          status: response.status,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      // Network error - continue to next model
      console.error("API request error:", error);
      continue;
    }
  }

  // All models exhausted
  return {
    success: false,
    error: "All free models exhausted quota",
    status: 429,
  };
}

/**
 * Fetches the list of available models from the API.
 * Used to discover free models dynamically.
 */
export async function fetchAvailableModels(
  baseUrl: string = "https://opencode.ai"
): Promise<GoModel[]> {
  try {
    const response = await fetch(`${baseUrl}/v1/models`, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "User-Agent": "opencode-web",
      },
    });

    if (!response.ok) {
      // Fallback to static free models if API fails
      return FREE_MODELS;
    }

    const data = await response.json();
    const rows = data?.data || [];

    // Map the API response to our GoModel format
    return rows
      .filter((row: any) => row?.id)
      .map((row: any) => ({
        id: row.id,
        name: row.name || row.id,
        requests: Infinity,
        allowance: Infinity,
        featured: row?.metadata?.tags?.includes("featured") || false,
        fresh: false,
        limitedTime: false,
        regions: false,
      }));
  } catch (error) {
    console.error("Failed to fetch models:", error);
    return FREE_MODELS;
  }
}

// Helper type for the request body
/** ChatCompletionBody — documented for Open MAGO Kit API/type reference. */
export interface ChatCompletionBody {
  model: string;
  messages: { role: string; content: string }[];
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  stream?: boolean;
}

/**
 * Makes a request with automatic model rotation on 429.
 * Returns the response data or an error.
 */
export async function chatCompletionWithRotation(
  body: ChatCompletionBody,
  baseUrl: string = "https://opencode.ai"
): Promise<ApiResponse> {
  // If the model is not in our free models list, try as-is first
  const isFreeModel = FREE_MODELS.some((m) => m.id === body.model);

  if (!isFreeModel) {
    // For non-free models, make the request without rotation
    // (the caller is responsible for handling quota)
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer any",
        "User-Agent": "opencode-web",
        "Accept": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (response.status === 429) {
      return {
        success: false,
        error: "Quota exceeded for selected model",
        status: 429,
      };
    }

    if (!response.ok) {
      return {
        success: false,
        error: data.error?.message || `HTTP ${response.status}`,
        status: response.status,
      };
    }

    return { success: true, data };
  }

  // For free models, use rotation
  return postWithModelRotation(`${baseUrl}/v1/chat/completions`, body, { baseUrl });
}