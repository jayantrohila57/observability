export function AppSidebarMain({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </main>
  );
}
