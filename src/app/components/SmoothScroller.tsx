"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroller({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevPathname.current = pathname;
      return;
    }
    const prev = prevPathname.current;
    prevPathname.current = pathname;
    const stripLang = (path: string) => path.replace(/^\/fr/, "") || "/";
    const isLangSwitch = stripLang(prev) === stripLang(pathname) && prev !== pathname;
    if (!isLangSwitch) window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("resize", refresh);
    window.addEventListener("load", refresh);
    const observer = new ResizeObserver(refresh);
    observer.observe(document.documentElement);
    const images = Array.from(document.images);
    images.forEach(image => {
      if (!image.complete) image.addEventListener("load", refresh, { once: true });
    });
    refresh();
    return () => {
      window.removeEventListener("resize", refresh);
      window.removeEventListener("load", refresh);
      observer.disconnect();
      images.forEach(image => image.removeEventListener("load", refresh));
    };
  }, []);

  return <>{children}</>;
}
