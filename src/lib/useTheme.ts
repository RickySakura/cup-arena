import { useEffect } from 'react';
import { applyTheme, getTheme, resetTheme } from './themes';
import type { Game } from './types';

/** 站点主题跟随「当前正在展示的游戏」变化 */
export function useSiteTheme(game?: Game | null) {
  const id = game?.id;
  const theme = game?.theme;
  const accent = game?.accent;
  const accent2 = game?.accent2;

  useEffect(() => {
    if (!id) {
      resetTheme();
      return;
    }
    applyTheme(getTheme({ theme: theme ?? 'arena', accent, accent2 }));
  }, [id, theme, accent, accent2]);
}
