export function SwipeGestureIcon({ filled = false }: { filled?: boolean } = {}) {
  return <svg className="swipe-gesture-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth={filled ? 3.5 : 2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 9H41M12 4L7 9L12 14M36 4L41 9L36 14" />
      <g className="swipe-finger">
        <path fill={filled ? "currentColor" : "none"} strokeWidth={filled ? 0 : 2.2}
          d={filled
            ? "M17 27V18a3 3 0 0 1 6 0v7a3 3 0 0 1 6 0v1a3 3 0 0 1 6 0v2a3 3 0 0 1 6 0v6c0 6-4 10-10 10h-5c-4 0-7-2-9-5l-7-9a3 3 0 0 1 4-4l3 3Z"
            : "M18 29V19a3 3 0 0 1 6 0v8l2-1a3 3 0 0 1 4 2l1-1a3 3 0 0 1 4 2l1 1a4 4 0 0 1 2 4l-1 5a5 5 0 0 1-5 4h-7a6 6 0 0 1-5-3l-7-9a3 3 0 0 1 4-4l3 3"} />
      </g>
    </g>
  </svg>;
}
