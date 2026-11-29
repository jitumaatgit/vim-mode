/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { generateHintLabels, normalizeHintChars } from "./hintLabels";
import { destroyHintOverlay, filterHintOverlay, renderHintOverlay } from "./hintOverlay";
import { collectHintTargets, type HintTarget } from "./hintTargets";

// Global (document-level, capture-phase) Vimium-style hint controller.
// Entirely patch-free: unlike the editor motions in core/, this never touches
// Discord's webpack modules, so client updates cannot break it.

interface ActiveHint {
    label: string;
    element: HTMLElement;
}

let mounted = false;
let enabled: () => boolean = () => true;
let hintChars: () => string = () => "";
let active = false;
let typed = "";
let hints: ActiveHint[] = [];

export function mountHints(isEnabled: () => boolean, getHintChars: () => string): void {
    if (mounted) return;
    mounted = true;
    enabled = isEnabled;
    hintChars = getHintChars;
    document.addEventListener("keydown", onGlobalKeyDown, true);
}

export function unmountHints(): void {
    if (!mounted) return;
    mounted = false;
    document.removeEventListener("keydown", onGlobalKeyDown, true);
    teardown();
}

function onGlobalKeyDown(e: KeyboardEvent): void {
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    // Never hijack typing. The editor-mode `f` (find-char motion in core/)
    // only runs while the message box is focused, so the two never collide.
    if (isEditable(document.activeElement)) {
        if (active) teardown();
        return;
    }

    if (active) {
        handleActiveKey(e);
        return;
    }

    if (e.key === "f" && enabled()) {
        showHints();
        if (active) {
            e.preventDefault();
            e.stopPropagation();
        }
    }
}

function handleActiveKey(e: KeyboardEvent): void {
    if (e.key === "Escape" || e.key === "Backspace") {
        // Backspace with nothing typed is just an exit, same as Escape.
        if (e.key === "Backspace" && typed.length > 0) {
            typed = typed.slice(0, -1);
            filterHintOverlay(typed);
        } else {
            teardown();
        }
        e.preventDefault();
        e.stopPropagation();
        return;
    }

    if (e.key.length === 1) {
        typed += e.key.toLowerCase();
        const matches = hints.filter(h => h.label.startsWith(typed));

        if (matches.length === 0) {
            teardown();
        } else if (matches.length === 1 && matches[0].label === typed) {
            const element = matches[0].element;
            teardown();
            activate(element);
        } else {
            filterHintOverlay(typed);
        }

        e.preventDefault();
        e.stopPropagation();
        return;
    }

    // Any other key (Enter, arrows, …) drops the hints and passes through.
    teardown();
}

function showHints(): void {
    const targets = collectHintTargets();
    if (targets.length === 0) return;

    const labels = generateHintLabels(targets.length, normalizeHintChars(hintChars()));
    const labeled: HintTarget[] = targets.map((t, i) => ({ ...t, label: labels[i] }));

    hints = labeled.map(t => ({ label: t.label, element: t.element }));
    typed = "";
    active = true;
    renderHintOverlay(labeled);

    // Discord's scrollers are virtualized; after any scroll the rects go stale,
    // so bail out instead of tracking positions (cheap and correct).
    window.addEventListener("scroll", onStalePosition, true);
    window.addEventListener("resize", onStalePosition);
}

function onStalePosition(): void {
    teardown();
}

function teardown(): void {
    if (!active) {
        destroyHintOverlay();
        return;
    }
    active = false;
    typed = "";
    hints = [];
    destroyHintOverlay();
    window.removeEventListener("scroll", onStalePosition, true);
    window.removeEventListener("resize", onStalePosition);
}

function activate(element: HTMLElement): void {
    // React handlers listen for bubbled pointer events, so this primes
    // hover-gated UI before the click lands.
    element.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    element.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));

    if (isEditable(element) || element instanceof HTMLSelectElement) {
        element.focus();
    } else {
        element.click();
    }
}

function isEditable(el: Element | null): boolean {
    return el instanceof HTMLElement && (
        isTextInput(el)
        || el instanceof HTMLTextAreaElement
        || el.isContentEditable
        || el.getAttribute("role") === "textbox"
    );
}

function isTextInput(el: HTMLElement): boolean {
    if (!(el instanceof HTMLInputElement)) return false;
    // Inputs like checkbox, radio, file, and button are actionable controls,
    // not text entry: hinting them must click/toggle them rather than focus.
    return ![
        "button",
        "checkbox",
        "color",
        "file",
        "hidden",
        "image",
        "radio",
        "range",
        "reset",
        "submit"
    ].includes(el.type);
}
