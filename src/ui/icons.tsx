type P = { className?: string };
const svg = (d: string, fill = false) =>
  function Icon({ className }: P) {
    return (
      <svg viewBox="0 0 24 24" className={className ?? 'ico'} aria-hidden="true" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    );
  };
export const Star = svg('M12 2.5l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.8l-5.9 3.7 1.7-6.7L2.5 9.400l6.900-.5z', true);
export const Gear = svg('M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2');
export const Back = svg('M15 4l-8 8 8 8');
export const Lamp = svg('M12 2v2M8 8h8l1.500 9h-11zM7 20h10M9 8a3 4 0 0 1 6 0M12 11v3');
export const Hold = svg('M12 3v14M12 21a8 8 0 0 1-8-7M12 21a8 8 0 0 0 8-7M8.500 8h7M12 3a1.500 1.500 0 1 0 0 .01');
export const Hull = svg('M3 13h18l-3 6H6zM12 3v10M12 4l6 6h-6', false);
export const Scroll = svg('M6 4h11v13a3 3 0 0 0 3 3H8a3 3 0 0 1-3-3V6M6 4a2 2 0 0 0-2 2v1h3M9 9h5M9 13h5');
export const Book = svg('M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14');
export const Retry = svg('M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5');
export const Music = svg('M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z');
export const Owl = svg('M5 4l3 3h8l3-3v9a7 7 0 0 1-14 0zM9 11a1.500 1.500 0 1 0 .01 0M15 11a1.500 1.500 0 1 0 .01 0M12 12.500v2M10 20v1.500M14 20v1.500');
