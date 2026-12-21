const STORAGE_KEY = 'chazzy.menuHintDismissed';

export function isMenuHintDismissed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) != null;
  } catch {
    return false;
  }
}

export function dismissMenuHint(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    return;
  }
}
