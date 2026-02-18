"use client";

import { useEffect, useRef, useCallback } from "react";
import type { NinmuData } from "@/types/ninmu";

interface UseNinmuStreamOptions {
  onData: (data: NinmuData) => void;
  enabled?: boolean;
}

/**
 * SSE ストリームでリアルタイムデータ更新を受信するフック
 * 自動再接続付き
 */
export function useNinmuStream({ onData, enabled = true }: UseNinmuStreamOptions) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const retryCountRef = useRef(0);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (!enabled) return;

    // 既存の接続をクリーンアップ
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const es = new EventSource("/api/stream");
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as NinmuData;
        onData(data);
        retryCountRef.current = 0;
      } catch {
        // パースエラーはスキップ
      }
    };

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;

      // 指数バックオフで再接続（最大30秒）
      const delay = Math.min(1000 * 2 ** retryCountRef.current, 30000);
      retryCountRef.current++;

      retryTimeoutRef.current = setTimeout(connect, delay);
    };
  }, [onData, enabled]);

  useEffect(() => {
    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }
    };
  }, [connect]);
}
