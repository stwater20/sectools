/** Shared vector geometry for the site, app icons and social cards. */
export const brandPaths = {
  blue: "M46 11H27c-7.18 0-13 5.82-13 13s5.82 13 13 13h1l6-10h-7a3 3 0 0 1 0-6h19V11Z",
  orange: "M18 53h19c7.18 0 13-5.82 13-13s-5.82-13-13-13h-1l-6 10h7a3 3 0 0 1 0 6H18v10Z",
};

export function brandSvg(background = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${background ? '<rect width="64" height="64" rx="16" fill="#fbfaf7"/>' : ""}<path fill="#28566e" d="${brandPaths.blue}"/><path fill="#e2702e" d="${brandPaths.orange}"/></svg>`;
}
