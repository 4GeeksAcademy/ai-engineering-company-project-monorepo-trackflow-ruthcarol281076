"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { RECORD_STAGES, RECORD_STATUSES } from "@/types/labels";
import type { RecordStage, RecordStatus } from "@/types/records";

export const PAGE_SIZE = 20;

export interface ListParams {
  status?: RecordStatus;
  stage?: RecordStage;
  search: string;
  page: number;
}

type ParamKey = "status" | "stage" | "search" | "page";
export type ParamPatch = Partial<Record<ParamKey, string | number | undefined>>;

interface ReadableParams {
  get(name: string): string | null;
}

function parseEnum<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return allowed.find((item) => item === value);
}

export function parseListParams(params: ReadableParams): ListParams {
  const page = Number.parseInt(params.get("page") ?? "1", 10);
  return {
    status: parseEnum(params.get("status"), RECORD_STATUSES),
    stage: parseEnum(params.get("stage"), RECORD_STAGES),
    search: params.get("search") ?? "",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

/** Lee los filtros desde la URL y permite cambiarlos sin recargar la página. */
export function useListParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const setParams = useCallback(
    (patch: ParamPatch) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        const isDefault = value === undefined || value === "" || (key === "page" && value === 1);
        if (isDefault) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { ...parseListParams(searchParams), setParams };
}
