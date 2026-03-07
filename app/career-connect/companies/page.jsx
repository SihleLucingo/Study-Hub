export default function CareerConnectCompaniesPage() {
  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-border bg-background px-8 py-4">
        <h1 className="text-2xl font-semibold">Featured Companies</h1>
        <p className="text-sm text-muted-foreground">Explore companies that are hiring</p>
      </header>
      <div className="flex-1 overflow-auto p-8">
        <div className="text-center text-muted-foreground">
          <p>Company profiles will be displayed here.</p>
        </div>
      </div>
    </div>
  )
}
