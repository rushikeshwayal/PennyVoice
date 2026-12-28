import AppIntents
internal import ExpoAppIntents

struct RecordExpenseIntent: AppIntent {
  static let title: LocalizedStringResource = "Record Expense"
  static let description = IntentDescription("Record an expense in PennyVoice.")
  static let openAppWhenRun = true

  @Parameter(title: "Amount", description: "The amount spent in Indian rupees.")
  var amount: Double

  @Parameter(title: "What was it for?", description: "A short description, such as lunch or petrol.")
  var expenseDescription: String

  @MainActor
  func perform() async throws -> some IntentResult & ProvidesDialog {
    guard amount.isFinite, amount > 0 else {
      return .result(dialog: "Please provide an expense amount greater than zero.")
    }
    let description = expenseDescription.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !description.isEmpty else {
      return .result(dialog: "Please tell me what the expense was for.")
    }

    await AppIntentDispatcher.shared.dispatch(
      name: "recordExpense",
      params: [
        "amount": .double(amount),
        "description": .string(description)
      ]
    )

    return .result(dialog: "Opening PennyVoice to record your expense.")
  }
}
