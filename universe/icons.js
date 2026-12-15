const paths={
  search:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  filter:'M2 6h4m4 0h12M2 12h12m4 0h4M2 18h6m4 0h10 M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16.8 7.2l-3.2 6.4-6.4 3.2 3.2-6.4Z',
  settings:'M10 2h4l.7 2.8 2.3 1.3 2.8-.8 2 3.4-2 2v2.6l2 2-2 3.4-2.8-.8-2.3 1.3L14 22h-4l-.7-2.8L7 17.9l-2.8.8-2-3.4 2-2v-2.6l-2-2 2-3.4 2.8.8 2.3-1.3Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  history:'M3 11a9 9 0 1 1 2 7 M2 5v6h6 M12 7v5l3 2',
  close:'M5 5l14 14M19 5 5 19', plus:'M5 12h14M12 5v14', minus:'M5 12h14',
  reset:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M1 12h5m12 0h5M12 1v5m0 12v5 M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
}
export function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
