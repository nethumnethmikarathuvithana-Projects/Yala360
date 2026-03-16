// ─── Logic Utilities ────────────────────────────────────────────────────────
// Small helper functions used across the Admin Portal components.

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * cn (Class Names)
 * A utility for conditionally joining CSS classes.
 * It uses 'clsx' for logic and 'tw-merge' to handle Tailwind conflicts.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
