import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function scrollToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const offset = parseFloat(getComputedStyle(element).scrollMarginTop) || 96;
  window.scrollTo({
    top: window.scrollY + element.getBoundingClientRect().top - offset,
    behavior: reduced ? 'auto' : 'smooth',
  });
}
