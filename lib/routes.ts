/** URL builders for paginated listings (page 1 has no /page/1/ suffix). */
export const articlesHref = (n: number) => (n === 1 ? "/articles/" : `/articles/page/${n}/`);
export const categoryHref = (slug: string) => (n: number) => (n === 1 ? `/category/${slug}/` : `/category/${slug}/page/${n}/`);
