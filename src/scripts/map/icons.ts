// What the systems hold, as plain line icons on a 24-unit square: no institution's own mark.
export const ICONS = {
  building: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6M8.5 11h.01M15.5 11h.01',
  law: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
  car: 'M3 16v-4l2.5-6h13L21 12v4zM6.5 16v2.5M17.5 16v2.5M3.5 11.5h17',
  tree: 'M12 21v-6M12 3l6 12H6z',
  cart: 'M2 4h3l2.5 11h11L21 7H6M9 20h.01M17 20h.01',
  person: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.5 3.5-7 8-7s8 2.5 8 7',
  home: 'M3 11l9-8 9 8M5.5 9.5V21h13V9.5M10 21v-6h4v6',
  euro: 'M18 6a7.5 7.5 0 1 0 0 12M3 10h10M3 14h10',
  ticket: 'M3 7h18v4a1.5 1.5 0 0 0 0 3v4H3v-4a1.5 1.5 0 0 0 0-3zM14 7v11',
}
export type IconName = keyof typeof ICONS
