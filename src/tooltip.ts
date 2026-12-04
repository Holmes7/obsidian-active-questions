/** One shared tooltip at a time, appended to a positioning layer. */

let activeTip: HTMLElement | null = null;

/** Hide the tooltip, e.g. when the heatmap scrolls away under the cursor. */
export function hideTip(): void {
  activeTip?.remove();
  activeTip = null;
}

/**
 * Show `text` above `target` while the pointer is over it. The tooltip is
 * positioned inside `layer`, which must sit outside any scrolling container.
 */
export function attachTooltip(target: HTMLElement, layer: HTMLElement, text: string): void {
  target.addEventListener("mouseenter", () => {
    showTip(target, layer, text);
  });
  target.addEventListener("mouseleave", hideTip);
}

function showTip(target: HTMLElement, layer: HTMLElement, text: string): void {
  hideTip();
  const tip = layer.createEl("div", { cls: "aq-tooltip", text });
  const targetRect = target.getBoundingClientRect();
  const layerRect = layer.getBoundingClientRect();
  const half = tip.offsetWidth / 2;
  const center = targetRect.left - layerRect.left + targetRect.width / 2;
  const left = Math.max(half, Math.min(center, layer.clientWidth - half));
  tip.style.left = `${String(left)}px`;
  tip.style.top = `${String(targetRect.top - layerRect.top - 4)}px`;
  activeTip = tip;
}
