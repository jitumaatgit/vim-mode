/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { HintTarget } from "./hintTargets";

const OVERLAY_ID = "vc-vim-hints-overlay";

// Plain DOM rather than a React portal: independent of Discord's layer stack,
// and teardown is a single remove().
export function renderHintOverlay(targets: HintTarget[]): void {
    destroyHintOverlay();

    const overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    Object.assign(overlay.style, {
        position: "fixed",
        inset: "0",
        pointerEvents: "none",
        zIndex: "9999"
    } satisfies Partial<CSSStyleDeclaration>);

    for (const target of targets) {
        const label = document.createElement("span");
        label.textContent = target.label;
        label.dataset.hintLabel = target.label;
        Object.assign(label.style, {
            position: "absolute",
            left: `${target.rect.left}px`,
            top: `${target.rect.top}px`,
            background: "#5865f2",
            color: "#fff",
            fontFamily: "var(--font-code, monospace)",
            fontSize: "11px",
            fontWeight: "600",
            lineHeight: "14px",
            padding: "1px 4px",
            borderRadius: "3px",
            border: "1px solid rgba(0, 0, 0, 0.4)",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.5)",
            textTransform: "uppercase"
        } satisfies Partial<CSSStyleDeclaration>);

        overlay.appendChild(label);
    }

    document.body.appendChild(overlay);
}

export function filterHintOverlay(prefix: string): void {
    const overlay = document.getElementById(OVERLAY_ID);
    if (!overlay) return;

    for (const label of overlay.querySelectorAll<HTMLElement>("[data-hint-label]")) {
        label.style.display = label.dataset.hintLabel!.startsWith(prefix) ? "" : "none";
    }
}

export function destroyHintOverlay(): void {
    document.getElementById(OVERLAY_ID)?.remove();
}
