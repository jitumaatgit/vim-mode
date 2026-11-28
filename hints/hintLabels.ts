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

export const HINT_CHARS = "asdfghjklqwertyuiopzxcvbnm";

// 24^2 = 576, so up to this many targets stay at 2-character labels.
export const MAX_HINT_TARGETS = 576;

export function generateHintLabels(count: number): string[] {
    if (count <= 0) return [];

    const base = HINT_CHARS.length;
    let length = 1;
    while (Math.pow(base, length) < count) length++;

    return Array.from({ length: count }, (_, i) => labelAt(i, length));
}

function labelAt(index: number, length: number): string {
    let label = "";
    for (let i = 0; i < length; i++) {
        label = HINT_CHARS[index % HINT_CHARS.length] + label;
        index = Math.floor(index / HINT_CHARS.length);
    }
    return label;
}
