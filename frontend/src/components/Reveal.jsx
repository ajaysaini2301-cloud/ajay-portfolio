import { useEffect, useRef, useState } from "react";

// Fades content in once when it scrolls into view. Shows immediately without IntersectionObserver or with reduced motion.
export default function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const node = ref.current;
    if (shown || !node) return undefined;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setShown(true); observer.disconnect(); } }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);
  return <Tag ref={ref} className={`reveal${shown ? " is-visible" : ""} ${className}`.trim()} {...rest}>{children}</Tag>;
}
