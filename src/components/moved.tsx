// A static export has no server redirects, so an old address is a page that forwards the browser.
export function Moved({ to }: { to: string }) {
  const href = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${to}`;
  return (
    <p className="mx-auto w-full max-w-[40rem] px-6 py-12">
      <meta httpEquiv="refresh" content={`0; url=${href}`} />
      <link rel="canonical" href={href} />
      This page has moved <a href={href}>here</a>.
    </p>
  );
}
