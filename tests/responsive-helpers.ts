import type { Page } from "@playwright/test";

export interface OverflowReport {
  viewportWidth: number;
  scrollWidth: number;
  overflowPx: number;
}

export interface OffendingElement {
  selector: string;
  left: number;
  right: number;
}

export interface SmallTarget {
  selector: string;
  width: number;
  height: number;
}

/** Measures horizontal page overflow relative to the layout viewport. */
export async function measureHorizontalOverflow(page: Page): Promise<OverflowReport> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const viewportWidth = doc.clientWidth;
    const scrollWidth = Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0);
    return { viewportWidth, scrollWidth, overflowPx: Math.max(0, scrollWidth - viewportWidth) };
  });
}

/** Finds visible elements that extend beyond the left or right edge of the viewport. */
export async function findElementsOutsideViewport(page: Page, tolerancePx = 1): Promise<OffendingElement[]> {
  return page.evaluate((tolerance) => {
    const width = document.documentElement.clientWidth;
    const describe = (el: Element) => {
      const id = el.id ? "#" + el.id : "";
      const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).join(".") : "";
      return el.tagName.toLowerCase() + id + cls;
    };
    const offenders: { selector: string; left: number; right: number }[] = [];
    document.querySelectorAll("body *").forEach((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return;
      if (style.position === "fixed") return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (rect.right > width + tolerance || rect.left < -tolerance) {
        offenders.push({ selector: describe(el), left: Math.round(rect.left), right: Math.round(rect.right) });
      }
    });
    return offenders;
  }, tolerancePx);
}

/** Finds visible interactive controls smaller than the given minimum size. */
export async function findSmallTapTargets(page: Page, minSize = 24): Promise<SmallTarget[]> {
  return page.evaluate((min) => {
    const selector = "a[href], button, input:not([type='hidden']), select, textarea, [role='button'], [tabindex]";
    const small: { selector: string; width: number; height: number }[] = [];
    document.querySelectorAll(selector).forEach((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      // Visually hidden controls (e.g. the 1x1 "toggle all" checkbox styled with clip) are not tap targets.
      const clipped = style.clip !== "auto" || (style.clipPath && style.clipPath !== "none");
      if (clipped || (rect.width <= 2 && rect.height <= 2) || Number(style.opacity) === 0) return;
      // Inline text links are exempt from the WCAG 2.2 target-size minimum.
      if (el.tagName === "A" && style.display === "inline") return;
      if (rect.width < min || rect.height < min) {
        const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30);
        small.push({
          selector: el.tagName.toLowerCase() + (label ? "[" + label + "]" : ""),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    });
    return small;
  }, minSize);
}
