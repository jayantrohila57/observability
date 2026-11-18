export function AppSidebarMain({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col p-4 overflow-y-auto h-[calc(100vh-var(--header-height))]">
      {children}
    </main>
  );
}
