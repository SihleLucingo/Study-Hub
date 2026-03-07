export default function HowToUsePage() {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-center justify-end border-b border-border px-8 py-6">
        
      </header>

      {/* Content */}
      <div className="flex-1 overflow-auto px-8 py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <h1 className="text-4xl font-semibold">How to use Study Hub</h1>

          <div className="space-y-6">
            <section className="space-y-3">
              <h2 className="text-2xl font-medium">Getting Started</h2>
              <p className="text-muted-foreground">
                Study Hub is your AI-powered learning assistant. Upload documents, images, or YouTube videos to get
                started.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-medium">Features</h2>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>Upload and analyze documents, PDFs, and images</li>
                <li>Study from YouTube videos with AI-generated summaries</li>
                <li>Create custom flashcards and practice tests</li>
                <li>Chat with AI about your study materials</li>
                <li>Organize your library with folders</li>
                <li>Generate personalized study timetables based on your subjects and preferences</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-medium">Tips</h2>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>Ask specific questions to get better answers</li>
                <li>Use practice tests to reinforce your learning</li>
                <li>Review flashcards regularly for better retention</li>
                <li>Organize materials into folders by subject</li>
                <li>Use the timetable generator to create a balanced study schedule</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
