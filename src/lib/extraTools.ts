import { useEffect, useState } from 'react';

/**
 * "Extra tools" switch (Dec 13 2026). Off by default: the sidebar shows only the everyday
 * prayer and website tools. On: Participants, Raised Hands, Audit Log, Reports & Incidents,
 * Church overview, Members, Households and Groups come back. Saved per browser.
 */
const KEY = 'sanctum:extra-tools';
const EVENT = 'sanctum-extra-tools';

export function readExtraTools(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export function setExtraTools(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* storage blocked: the switch just won't persist */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: on }));
}

export function useExtraTools(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(readExtraTools);
  useEffect(() => {
    const sync = () => setOn(readExtraTools());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return [on, (next: boolean) => {
    setExtraTools(next);
    setOn(next);
  }];
}
