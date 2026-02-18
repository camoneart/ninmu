// NARUTO テーマ定義
// 木ノ葉の里をモチーフにしたカラーパレットとデザイントークン

export const narutoTheme = {
  colors: {
    // 基本カラー
    konoha: {
      green: "#2D5016",      // 木ノ葉の深緑
      darkGreen: "#1A3009",  // 深い森の緑
      lightGreen: "#4A7A2E", // 明るい葉の緑
    },
    scroll: {
      brown: "#8B6914",      // 巻物の茶
      darkBrown: "#5C4510",  // 暗い巻物
      lightBrown: "#B8941E", // 明るい巻物
    },
    washi: {
      cream: "#F5F0E1",      // 和紙のクリーム
      light: "#FAF8F0",      // 明るい和紙
      dark: "#E8E0CC",       // 暗い和紙
    },
    hokage: {
      red: "#C41E3A",        // 火影の赤
      darkRed: "#8B1525",    // 深い赤
      lightRed: "#E63950",   // 明るい赤
    },
    naruto: {
      orange: "#FF6B2B",     // ナルトのオレンジ
      darkOrange: "#CC5522", // 暗いオレンジ
      lightOrange: "#FF8F5A",// 明るいオレンジ
    },
    // ダークモード（夜の里）
    night: {
      bg: "#0F1729",         // 夜空の藍色
      surface: "#1A2540",    // 建物の影
      surfaceHover: "#243054",
      border: "#2D3A5C",
      text: "#E8E0CC",       // 月明かりに照らされた和紙
      textMuted: "#8A94AD",  // 霞んだテキスト
      accent: "#4A8BDF",     // 月明かり
    },
    // ライトモード（昼の里）
    day: {
      bg: "#FAF8F0",         // 和紙色
      surface: "#FFFFFF",    // 白い建物
      surfaceHover: "#F5F0E1",
      border: "#E0D8C4",
      text: "#1A1A1A",       // 墨色
      textMuted: "#6B6358",  // 薄墨
      accent: "#2D5016",     // 木ノ葉の緑
    },
  },
  // カラムのテーマカラー
  columnColors: {
    backlog: {
      header: "from-gray-600 to-gray-700",
      headerLight: "from-gray-200 to-gray-300",
      badge: "bg-gray-500",
      border: "border-gray-500/30",
    },
    todo: {
      header: "from-blue-600 to-blue-700",
      headerLight: "from-blue-100 to-blue-200",
      badge: "bg-blue-500",
      border: "border-blue-500/30",
    },
    in_progress: {
      header: "from-orange-500 to-orange-600",
      headerLight: "from-orange-100 to-orange-200",
      badge: "bg-orange-500",
      border: "border-orange-500/30",
    },
    completed: {
      header: "from-green-600 to-green-700",
      headerLight: "from-green-100 to-green-200",
      badge: "bg-green-500",
      border: "border-green-500/30",
    },
  },
  // 優先度カラー
  priorityColors: {
    S: { bg: "bg-red-600", text: "text-white", border: "border-red-500" },
    A: { bg: "bg-orange-500", text: "text-white", border: "border-orange-400" },
    B: { bg: "bg-yellow-500", text: "text-black", border: "border-yellow-400" },
    C: { bg: "bg-blue-500", text: "text-white", border: "border-blue-400" },
    D: { bg: "bg-gray-400", text: "text-white", border: "border-gray-300" },
  },
} as const;
