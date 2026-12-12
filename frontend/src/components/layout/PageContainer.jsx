/**
 * Contenedor responsive de todas las páginas (BR-15, BR-16).
 * @param {{ children?: import("react").ReactNode, className?: string }} props
 */
export default function PageContainer({ children, className = "" }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main
        className={`mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 ${className}`.trim()}
      >
        {children}
      </main>
    </div>
  );
}
