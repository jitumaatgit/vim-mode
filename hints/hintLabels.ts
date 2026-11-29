/*
 * Vencord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Label generation for link hints.
//
// All labels for a hint batch share one length: the smallest L such that
// base^L >= target count. Keeping every label the same length makes prefix
// filtering unambiguous — a typed string either matches exactly one label
// (activate it), is a prefix of several labels (keep filtering), or matches
// nothing (teardown).

// Vimium's default linkHintCharacters, kept for muscle-memory parity when the
// plugin's hintCharacters setting is left at its default.
export const DEFAULT_HINT_CHARS = "sadfjklewcmpgh";

// Cap so a pathological view can't flood the overlay. With the default
// 12-char set this keeps labels at 3 characters maximum (12^3 = 1728).
export const MAX_HINT_TARGETS = 512;

export function normalizeHintChars(raw: string): string {
    const chars = [...new Set(raw.toLowerCase().replace(/\s+/g, ""))];
    // A one-character alphabet cannot produce unique labels: base^L stays 1
    // forever, so it would hang the renderer when building a hint batch.
    return chars.length > 1 ? chars.join("") : DEFAULT_HINT_CHARS;
}

export function generateHintLabels(count: number, chars: string): string[] {
    if (count <= 0) return [];

    const base = chars.length;
    let length = 1;
    while (Math.pow(base, length) < count) length++;

    return Array.from({ length: count }, (_, i) => labelAt(i, length, chars));
}

function labelAt(index: number, length: number, chars: string): string {
    let label = "";
    for (let i = 0; i < length; i++) {
        label = chars[index % chars.length] + label;
        index = Math.floor(index / chars.length);
    }
    return label;
}
