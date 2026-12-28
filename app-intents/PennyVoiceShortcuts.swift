import AppIntents

struct PennyVoiceShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: RecordExpenseIntent(),
      phrases: [
        "Record an expense with \(.applicationName)",
        "Add an expense with \(.applicationName)",
        "I spent money with \(.applicationName)"
      ],
      shortTitle: "Record expense",
      systemImageName: "indianrupeesign.circle"
    )
  }
}
