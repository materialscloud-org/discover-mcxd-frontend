import { OverviewIcon } from "../assets/sectionIcons";

/**
 * Central ToC registry for the MC1D detail page.
 *
 * Each entry: { id, label, logo }.
 * - `id` must match the `data-toc-section` attribute on the section's
 *   existing HTML element (see each *Section/index.jsx).
 * - `logo` is any React node, reused wherever sections are listed.
 *
 * The ToC itself is built from the existing HTML: only entries found in
 * the DOM are shown, in this order.
 */
export const MC1D_TOC_REGISTRY = [
  { id: "overview", label: "General overview", logo: <OverviewIcon /> },
];
