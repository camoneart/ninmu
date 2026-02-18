"use client";

import { useState, useCallback } from "react";
import type { NinmuData, Ninmu, NinmuStatus } from "@/types/ninmu";
import { useNinmuStream } from "./useNinmuStream";

/**
 * 任務データの取得・更新・リアルタイム同期を管理するフック
 */
export function useNinmuData(initialData: NinmuData | null) {
  const [data, setData] = useState<NinmuData | null>(initialData);
  const [isUpdating, setIsUpdating] = useState(false);

  // SSE でリアルタイム同期
  useNinmuStream({
    onData: useCallback((newData: NinmuData) => {
      if (!isUpdating) {
        setData(newData);
      }
    }, [isUpdating]),
  });

  // 任務のステータスとランクを更新（楽観的更新）
  const moveNinmu = useCallback(
    async (ninmuId: string, newStatus: NinmuStatus, newRank: number) => {
      if (!data) return;

      // 楽観的更新
      setIsUpdating(true);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ninmu: prev.ninmu.map((n) =>
            n.id === ninmuId
              ? { ...n, status: newStatus, rank: newRank, updatedAt: new Date().toISOString() }
              : n
          ),
        };
      });

      try {
        await fetch(`/api/ninmu/${ninmuId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus, rank: newRank }),
        });
      } catch (error) {
        console.error("任務の移動に失敗:", error);
        // 楽観的更新のロールバック → データを再取得
        try {
          const res = await fetch("/api/ninmu");
          if (res.ok) {
            const freshData = await res.json();
            setData(freshData);
          }
        } catch {
          // ロールバックも失敗した場合は次のSSE更新を待つ
        }
      } finally {
        setIsUpdating(false);
      }
    },
    [data]
  );

  // 任務を更新
  const updateNinmu = useCallback(
    async (ninmuId: string, updates: Partial<Ninmu>) => {
      if (!data) return;

      setIsUpdating(true);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ninmu: prev.ninmu.map((n) =>
            n.id === ninmuId
              ? { ...n, ...updates, updatedAt: new Date().toISOString() }
              : n
          ),
        };
      });

      try {
        await fetch(`/api/ninmu/${ninmuId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
      } catch (error) {
        console.error("任務の更新に失敗:", error);
      } finally {
        setIsUpdating(false);
      }
    },
    [data]
  );

  // 任務を作成
  const createNinmu = useCallback(
    async (input: { subject: string; description?: string; status?: NinmuStatus; priority?: string }) => {
      try {
        const res = await fetch("/api/ninmu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        if (res.ok) {
          const newNinmu = await res.json();
          setData((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              ninmu: [...prev.ninmu, newNinmu],
            };
          });
          return newNinmu;
        }
      } catch (error) {
        console.error("任務の作成に失敗:", error);
      }
      return null;
    },
    []
  );

  // 任務を削除
  const deleteNinmu = useCallback(
    async (ninmuId: string) => {
      if (!data) return;

      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ninmu: prev.ninmu.filter((n) => n.id !== ninmuId),
        };
      });

      try {
        await fetch(`/api/ninmu/${ninmuId}`, { method: "DELETE" });
      } catch (error) {
        console.error("任務の削除に失敗:", error);
      }
    },
    [data]
  );

  return {
    data,
    isUpdating,
    moveNinmu,
    updateNinmu,
    createNinmu,
    deleteNinmu,
  };
}
