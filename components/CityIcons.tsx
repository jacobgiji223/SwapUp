import React from 'react';

const iconProps = {
  viewBox: "0 0 64 64",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "w-12 h-12 text-gray-700"
} as const;


export const CityIcons: Record<string, React.FC> = {
  'Mumbai': () => <svg {...iconProps}><path d="M12 52v-8h40v8M20 44v-16l12-12 12 12v16M12 44h40M28 44v-12h8v12 M22 28a10 10 0 0110-10m10 0a10 10 0 0110 10" /></svg>,
  'Delhi-NCR': () => <svg {...iconProps}><path d="M12 52h40M22 52V22a10 10 0 0120 0v30M10 22h44"/></svg>,
  'Bengaluru': () => <svg {...iconProps}><path d="M12 52h40 M14 52V30l18-12 18 12v22 M12 28h40 M32 30a6 6 0 11-12 0 M44 30a6 6 0 11-12 0 M22 52v-12h20v12"/></svg>,
  'Hyderabad': () => <svg {...iconProps}><path d="M12 52h40M16 52V36l-4-4V12h8v20l4 4M48 52V36l4-4V12h-8v20l-4 4 M24 52v-20l8-8 8 8v20M20 12h24 M20 22h24"/></svg>,
  'Chandigarh': () => <svg {...iconProps}><path d="M32 44V12M22 22c-5 0-5 10 0 10h20C47 32 47 22 42 22 M22 22c0-6 10-6 10-12 M42 22c0-6-10-6-10-12"/></svg>,
  'Ahmedabad': () => <svg {...iconProps}><path d="M12 52h40M22 52V22h20v30 M12 22a10 10 0 0110-10 h20 a10 10 0 0110 10 M32 32a12 12 0 00-12 12M32 32a12 12 0 0112 12 M20 32h24"/></svg>,
  'Chennai': () => <svg {...iconProps}><path d="M12 52h40M18 52v-10h28v10M22 42V32h20v10M26 32V22h12v10M29 22V12h6v10"/></svg>,
  'Pune': () => <svg {...iconProps}><path d="M12 52h40 M14 52V30h36v22 M14 30l-4-6h44l-4 6 M20 52v-14h-4v-8h32v8h-4v14 M28 52v-10h8v10"/></svg>,
  'Kolkata': () => <svg {...iconProps}><path d="M12 52v-4h40v4M18 48V30l14-14 14 14v18 M32 16a8 8 0 11-16 0 M46 16a8 8 0 11-16 0 M12 30h40"/></svg>,
  'Kochi': () => <svg {...iconProps}><path d="M10 52l12-40 M54 52L42 12 M10 52a20 2 0 0044 0 M22 12h20"/></svg>,
};
