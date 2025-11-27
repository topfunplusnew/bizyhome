export const PC_ONLY_ROUTES: readonly string[] = [
  '/comfy-ui',
  '/gift',
  '/notify',
  '/price',
  // '/privacy-policy',
  '/publish',
  '/publish/model',
  '/publish/workflow',
  '/workbench',
  '/community/app/:id', //ai应用详情页
];

export const PC_ONLY_ROUTE_MAP: Record<string, true> = Object.fromEntries(
  PC_ONLY_ROUTES.filter(p => !p.includes(':')).map(p => [p, true])
);

function createPathMatcher(pattern: string): (path: string) => boolean {
  if (!pattern.includes(':')) return (path: string) => path === pattern;
  const regex = new RegExp('^' + pattern.replace(/:[^/]+/g, '[^/]+') + '$');
  return (path: string) => regex.test(path);
}

const pcMatchers = PC_ONLY_ROUTES.map(createPathMatcher);

export function isPcOnlyRoute(pathname: string): boolean {
  const path = pathname || '/';
  return pcMatchers.some(m => m(path));
}
