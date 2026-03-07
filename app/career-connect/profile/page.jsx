export default function CareerConnectProfilePage() {
  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-border bg-background px-8 py-4">
        <h1 className="text-2xl font-semibold">My Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your career profile</p>
      </header>
      <div className="flex-1 overflow-auto p-8">
        <div className="text-center text-muted-foreground">
          <p>Your profile information will be displayed here.</p>
        </div>
      </div>
    </div>
  )
}
