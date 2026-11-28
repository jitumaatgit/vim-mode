/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { MAX_HINT_TARGETS } from "./hintLabels";

export interface HintTarget {
    label: string;
    element: HTMLElement;
    rect: DOMRect;
}

// Selectors keyed off ARIA roles and real elements — never hashed Discord
// class names, which rotate on every client update.
const CLICKABLE_SELECTOR = [
    "a[href]",
    "button",
    "select",
    "textarea",
    "input:not([type='hidden'])",
    "[role='button']",
    "[role='link']",
    "[role='menuitem']",
    "[role='menuitemcheckbox']",
    "[role='menuitemradio']",
    "[role='option']",
    "[role='tab']",
    "[role='switch']",
    "[role='checkbox']",
    "[role='treeitem']",
    "[contenteditable='true']"
].join(",");

export function collectHintTargets(): HintTarget[] {
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(CLICKABLE_SELECTOR));
    const candidateSet = new Set<HTMLElement>(candidates);

    const targets: { element: HTMLElement; rect: DOMRect }[] = [];
    for (const el of candidates) {
        if (!isHintable(el, candidateSet)) continue;

        const rect = el.getBoundingClientRect();
        targets.push({ element: el, rect });
        if (targets.length >= MAX_HINT_TARGETS) break;
    }

    // Natural reading order so short/first labels sit on top-left elements.
    targets.sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);

    return targets.map(t => ({ ...t, label: "" }));
}

function isHintable(el: HTMLElement, candidateSet: Set<HTMLElement>): boolean {
    // Skip when an outer clickable wraps this one — hint the container once.
    for (let ancestor = el.parentElement; ancestor; ancestor = ancestor.parentElement) {
        if (candidateSet.has(ancestor)) return false;
    }

    if (el.closest("[aria-hidden='true']")) return false;
    if ((el as HTMLButtonElement).disabled) return false;
    if (el.dataset.hintLabel) return false; // never hint our own overlay labels

    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return false;

    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    return rect.bottom > 0 && rect.top < viewportHeight
        && rect.right > 0 && rect.left < viewportWidth;
}
