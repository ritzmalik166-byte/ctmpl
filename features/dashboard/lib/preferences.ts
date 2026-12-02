"use client";

import { useSyncExternalStore } from "react";

/**
 * Dashboard preferences (theme + sidebar mode), kept on <html> so CSS can use
 * them before React loads: `dark` class → `dark:` variant, data-sidebar →
 * `collapsed:` variant (see globals.css). Saved in localStorage.
 */

export const THEME_KEY = "ctm-dash-theme";
export const SIDEBAR_KEY = "ctm-dash-sidebar";

/** Inline <head> script: applies saved preferences before the first paint (no flash). */
export const preferencesScript = `try{var d=document.documentElement,t=localStorage.getItem("${THEME_KEY}");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark");if(localStorage.getItem("${SIDEBAR_KEY}")==="collapsed")d.dataset.sidebar="collapsed"}catch(e){}`;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-sidebar"] });
  return () => observer.disconnect();
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
}

export function useTheme() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    save(THEME_KEY, next ? "dark" : "light");
  };
  return { dark, toggle };
}

export function useSidebarMode() {
  const collapsed = useSyncExternalStore(subscribe, () => document.documentElement.dataset.sidebar === "collapsed", () => false);
  const toggle = () => {
    const html = document.documentElement;
    const next = html.dataset.sidebar !== "collapsed";
    if (next) html.dataset.sidebar = "collapsed";
    else delete html.dataset.sidebar;
    save(SIDEBAR_KEY, next ? "collapsed" : "expanded");
  };
  return { collapsed, toggle };
}

/** Fired after a user is approved / deactivated / deleted, so badges and counts refresh. */
export const USERS_CHANGED_EVENT = "ctm-dash:users-changed";
export const announceUsersChanged = () => window.dispatchEvent(new Event(USERS_CHANGED_EVENT));
