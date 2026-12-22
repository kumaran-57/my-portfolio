// Next Link handles the base path itself. Public assets and browser history do not.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function publicPath(path: string) {
  return `${basePath}${path}`;
}

export function appPathname(pathname: string) {
  const path = basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))
    ? pathname.slice(basePath.length)
    : pathname;
  return path.replace(/\/+$/, "") || "/";
}
