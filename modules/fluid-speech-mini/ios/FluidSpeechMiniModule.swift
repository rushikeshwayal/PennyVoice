import ExpoModulesCore
import FluidAudio
import Foundation
import CryptoKit

public final class FluidSpeechMiniModule: Module {
  private let installer = FluidSpeechMiniInstaller()
  private var manager: AsrManager?

  public func definition() -> ModuleDefinition {
    Name("FluidSpeechMini")

    AsyncFunction("getStatus") { () async -> [String: Any] in
      return await self.installer.status()
    }

    AsyncFunction("downloadModel") { () async throws -> [String: Any] in
      try await self.installer.install()
      return await self.installer.status()
    }

    AsyncFunction("initialize") { () async throws -> [String: Any] in
      let directory = try await self.installer.modelDirectory()
      let models = try await AsrModels.load(from: directory, version: .fluidParakeetMini)
      let asr = AsrManager()
      try await asr.initialize(models: models)
      self.manager = asr
      return ["ready": await asr.isAvailable]
    }

    AsyncFunction("transcribe") { (audioFilePath: String) async throws -> [String: Any] in
      guard let asr = self.manager else {
        throw FluidSpeechError.notInitialized
      }
      let url = URL(fileURLWithPath: audioFilePath)
      guard url.isFileURL, FileManager.default.fileExists(atPath: url.path) else {
        throw FluidSpeechError.invalidAudioFile
      }
      let started = Date()
      let result = try await asr.transcribe(url, source: .system)
      return [
        "text": result.text,
        "durationMs": Date().timeIntervalSince(started) * 1000
      ]
    }

    AsyncFunction("removeModel") { () async throws -> [String: Any] in
      self.manager = nil
      try await self.installer.remove()
      return await self.installer.status()
    }
  }
}

private enum FluidSpeechError: LocalizedError {
  case notInitialized
  case invalidAudioFile
  var errorDescription: String? {
    switch self {
    case .notInitialized: return "Speech model is not initialized."
    case .invalidAudioFile: return "The audio file does not exist."
    }
  }
}

private actor FluidSpeechMiniInstaller {
  private let archiveURL = URL(string: "https://models.fluidvoice.app/parakeet/fluid-mini/1.0.0/fluid-parakeet-mini-coreml.tar")!
  private let modelName = "fluid-parakeet-mini-coreml"
  private let expectedArchiveSize: Int64 = 254_089_750

  private var currentState = "notDownloaded"
  private var lastError: String?

  private var supportDirectory: URL {
    FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
      .appendingPathComponent("PennyVoice", isDirectory: true)
  }

  private var installedDirectory: URL {
    supportDirectory.appendingPathComponent(modelName, isDirectory: true)
  }

  func status() -> [String: Any] {
    [
      "status": currentState,
      "downloaded": FileManager.default.fileExists(atPath: installedDirectory.appendingPathComponent("manifest.json").path),
      "error": lastError as Any? ?? NSNull()
    ]
  }

  func modelDirectory() throws -> URL {
    guard FileManager.default.fileExists(atPath: installedDirectory.appendingPathComponent("manifest.json").path) else {
      throw NSError(domain: "FluidSpeechMini", code: 1, userInfo: [NSLocalizedDescriptionKey: "Speech model has not been downloaded."])
    }
    return installedDirectory
  }

  func install() async throws {
    if FileManager.default.fileExists(atPath: installedDirectory.appendingPathComponent("manifest.json").path) {
      currentState = "ready"
      return
    }
    currentState = "downloading"
    lastError = nil
    let staging = supportDirectory.appendingPathComponent(".fluid-mini-staging", isDirectory: true)
    let archive = supportDirectory.appendingPathComponent(".fluid-mini-download.tar")
    do {
      try FileManager.default.createDirectory(at: supportDirectory, withIntermediateDirectories: true)
      try? FileManager.default.removeItem(at: staging)
      try? FileManager.default.removeItem(at: archive)
      let (temporaryURL, response) = try await URLSession.shared.download(from: archiveURL)
      guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
        throw NSError(domain: "FluidSpeechMini", code: 2, userInfo: [NSLocalizedDescriptionKey: "Model download failed: invalid HTTP response."])
      }
      let actualArchiveSize = (try FileManager.default.attributesOfItem(atPath: temporaryURL.path)[.size] as? NSNumber)?.int64Value ?? 0
      guard actualArchiveSize == expectedArchiveSize else {
        throw NSError(domain: "FluidSpeechMini", code: 3, userInfo: [NSLocalizedDescriptionKey: "Model archive size verification failed."])
      }
      try FileManager.default.moveItem(at: temporaryURL, to: archive)
      try FileManager.default.createDirectory(at: staging, withIntermediateDirectories: true)
      try Self.extractAndVerifyTar(at: archive, to: staging)
      let extracted = staging.appendingPathComponent(modelName, isDirectory: true)
      guard FileManager.default.fileExists(atPath: extracted.appendingPathComponent("manifest.json").path) else {
        throw NSError(domain: "FluidSpeechMini", code: 4, userInfo: [NSLocalizedDescriptionKey: "The downloaded archive has an unexpected folder layout."])
      }
      try? FileManager.default.removeItem(at: installedDirectory)
      try FileManager.default.moveItem(at: extracted, to: installedDirectory)
      try? FileManager.default.removeItem(at: staging)
      try? FileManager.default.removeItem(at: archive)
      currentState = "ready"
    } catch {
      try? FileManager.default.removeItem(at: staging)
      try? FileManager.default.removeItem(at: archive)
      currentState = "failed"
      lastError = error.localizedDescription
      throw error
    }
  }

  func remove() throws {
    try? FileManager.default.removeItem(at: installedDirectory)
    currentState = "notDownloaded"
    lastError = nil
  }

  private struct Manifest: Decodable {
    struct Entry: Decodable {
      let path: String
      let size: Int64
      let sha256: String
    }
    let schemaVersion: Int
    let modelID: String
    let files: [Entry]
  }

  private static func extractAndVerifyTar(at archive: URL, to destination: URL) throws {
    let handle = try FileHandle(forReadingFrom: archive)
    defer { try? handle.close() }
    var extractedRoot: URL?
    var extractedPaths = Set<String>()

    while true {
      guard let header = try handle.read(upToCount: 512), header.count == 512 else { break }
      if header.allSatisfy({ $0 == 0 }) { break }
      let name = readString(header, 0, 100)
      let prefix = readString(header, 345, 155)
      let relative = prefix.isEmpty ? name : prefix + "/" + name
      let type = header[156]
      let size = parseOctal(header, 124, 12)
      guard !relative.isEmpty,
            !relative.hasPrefix("/"),
            !relative.split(separator: "/").contains(".."),
            !relative.contains("\\"),
            type == 0 || type == 48 || type == 53 else {
        throw NSError(domain: "FluidSpeechMini", code: 5, userInfo: [NSLocalizedDescriptionKey: "Unsafe or unsupported TAR entry."])
      }

      let components = relative.split(separator: "/").map(String.init)
      guard let root = components.first, root == "fluid-parakeet-mini-coreml" else {
        throw NSError(domain: "FluidSpeechMini", code: 6, userInfo: [NSLocalizedDescriptionKey: "Unexpected TAR root directory."])
      }
      let target = components.dropFirst().reduce(destination.appendingPathComponent(root, isDirectory: true)) {
        $0.appendingPathComponent($1)
      }
      if extractedRoot == nil { extractedRoot = destination.appendingPathComponent(root, isDirectory: true) }

      if type == 53 {
        try FileManager.default.createDirectory(at: target, withIntermediateDirectories: true)
      } else {
        try FileManager.default.createDirectory(at: target.deletingLastPathComponent(), withIntermediateDirectories: true)
        FileManager.default.createFile(atPath: target.path, contents: nil)
        let output = try FileHandle(forWritingTo: target)
        var remaining = size
        while remaining > 0 {
          let chunkSize = Int(min(remaining, 1024 * 1024))
          guard let chunk = try handle.read(upToCount: chunkSize), chunk.count == chunkSize else {
            throw NSError(domain: "FluidSpeechMini", code: 7, userInfo: [NSLocalizedDescriptionKey: "Truncated TAR entry."])
          }
          try output.write(contentsOf: chunk)
          remaining -= Int64(chunk.count)
        }
        try output.close()
        extractedPaths.insert(components.dropFirst().joined(separator: "/"))
      }
      let padding = (512 - (size % 512)) % 512
      if padding > 0 { _ = try handle.read(upToCount: Int(padding)) }
    }

    guard let root = extractedRoot else {
      throw NSError(domain: "FluidSpeechMini", code: 8, userInfo: [NSLocalizedDescriptionKey: "Empty model archive."])
    }
    let manifestURL = root.appendingPathComponent("manifest.json")
    let manifestData = try Data(contentsOf: manifestURL)
    let manifest = try JSONDecoder().decode(Manifest.self, from: manifestData)
    guard manifest.schemaVersion == 1, manifest.modelID == "fluid-parakeet-mini-split4",
          manifest.files.count > 0 else {
      throw NSError(domain: "FluidSpeechMini", code: 9, userInfo: [NSLocalizedDescriptionKey: "Unsupported model manifest."])
    }
    let expectedPaths = Set(manifest.files.map(\.path))
    guard extractedPaths == expectedPaths.union(["manifest.json"]),
          manifest.files.reduce(Int64(0), { $0 + $1.size }) == 254_089_750 else {
      throw NSError(domain: "FluidSpeechMini", code: 14, userInfo: [NSLocalizedDescriptionKey: "Archive contents do not match the expected model manifest layout."])
    }
    for entry in manifest.files {
      let parts = entry.path.split(separator: "/")
      guard !entry.path.hasPrefix("/"), !parts.contains(".."), !entry.path.contains("\\") else {
        throw NSError(domain: "FluidSpeechMini", code: 10, userInfo: [NSLocalizedDescriptionKey: "Unsafe manifest path."])
      }
      let fileURL = parts.reduce(root) { $0.appendingPathComponent(String($1)) }
      let values = try fileURL.resourceValues(forKeys: [.fileSizeKey, .isRegularFileKey])
      guard values.isRegularFile == true, Int64(values.fileSize ?? -1) == entry.size else {
        throw NSError(domain: "FluidSpeechMini", code: 11, userInfo: [NSLocalizedDescriptionKey: "Model file size verification failed: \(entry.path)"])
      }
      let digest = SHA256.hash(data: try Data(contentsOf: fileURL, options: [.mappedIfSafe]))
      let hex = digest.map { String(format: "%02x", $0) }.joined()
      guard hex == entry.sha256.lowercased() else {
        throw NSError(domain: "FluidSpeechMini", code: 12, userInfo: [NSLocalizedDescriptionKey: "Model file checksum verification failed: \(entry.path)"])
      }
    }
  }

  private static func readString(_ data: Data, _ offset: Int, _ length: Int) -> String {
    let slice = data[offset..<(offset + length)]
    return String(decoding: slice.prefix { $0 != 0 }, as: UTF8.self)
  }

  private static func parseOctal(_ data: Data, _ offset: Int, _ length: Int) -> Int64 {
    let raw = readString(data, offset, length).trimmingCharacters(in: .whitespacesAndNewlines.union(CharacterSet(charactersIn: "\0")))
    return Int64(raw, radix: 8) ?? 0
  }
}
