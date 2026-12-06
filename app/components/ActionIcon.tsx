const paths = {
  experience: "M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M4 12a20 20 0 0 0 16 0M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z",
  download: "M12 3v12m-4-4 4 4 4-4M5 16v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4",
  external: "M13 5h6v6m0-6-8 8m-2-8H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3",
  jump: "M12 4v15m-5-5 5 5 5-5",
} as const;

export function ActionIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d={paths[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
