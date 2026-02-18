"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ScrollText, Sun, Moon, Plus } from "lucide-react";

interface HeaderProps {
  projectName: string;
  ninmuCount: number;
  onCreateNinmu?: () => void;
}

export function Header({ projectName, ninmuCount, onCreateNinmu }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="bg-surface border-b border-border-custom px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* 木ノ葉マーク風ロゴ */}
          <div className="w-9 h-9 bg-konoha-green rounded-full flex items-center justify-center shrink-0">
            <ScrollText size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-serif text-lg sm:text-xl font-bold tracking-wide">
              任務<span className="text-text-muted text-xs sm:text-sm font-sans font-normal ml-2">ninmu</span>
            </h1>
            <p className="text-text-muted text-[0.65rem] sm:text-xs">
              {projectName} — {ninmuCount}件の任務
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 任務作成ボタン */}
          {onCreateNinmu && (
            <button
              onClick={onCreateNinmu}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-konoha-green text-white text-xs rounded hover:bg-konoha-green/90 transition-colors"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">新規任務</span>
            </button>
          )}

          {/* テーマ切り替え */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 text-text-muted hover:text-foreground rounded-lg hover:bg-surface-hover transition-colors"
              title={theme === "dark" ? "昼の里に切り替え" : "夜の里に切り替え"}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          )}

          <div className="text-text-muted text-[0.6rem] font-mono hidden sm:block">
            v1.0.0
          </div>
        </div>
      </div>
    </header>
  );
}
