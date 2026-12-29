const widths = { text: "max-w-[40rem]", list: "max-w-[48rem]", wide: "max-w-[56rem]" };

export function Page({
  title,
  width = "text",
  children,
}: {
  title?: string;
  width?: keyof typeof widths;
  children: React.ReactNode;
}) {
  return (
    <section className={`mx-auto w-full px-6 py-16 ${widths[width]}`}>
      {title ? <h1 className="title mb-6 text-xl">{title}</h1> : null}
      {children}
    </section>
  );
}
