import ExpoModulesCore
import Foundation

/// Thin wrapper over NSUbiquitousKeyValueStore. Merging and size checks happen in JavaScript.
public final class ICloudKVStoreModule: Module {
  private var observer: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("ICloudKVStore")

    Events("onChange")

    OnStartObserving {
      self.startObserving()
    }

    OnStopObserving {
      self.stopObserving()
    }

    OnDestroy {
      self.stopObserving()
    }

    Function("isSignedIn") { () -> Bool in
      return FileManager.default.ubiquityIdentityToken != nil
    }

    AsyncFunction("getString") { (key: String) -> String? in
      return NSUbiquitousKeyValueStore.default.string(forKey: key)
    }

    AsyncFunction("setString") { (key: String, value: String) in
      NSUbiquitousKeyValueStore.default.set(value, forKey: key)
    }

    AsyncFunction("remove") { (key: String) in
      NSUbiquitousKeyValueStore.default.removeObject(forKey: key)
    }

    AsyncFunction("getAllKeys") { () -> [String] in
      return Array(NSUbiquitousKeyValueStore.default.dictionaryRepresentation.keys)
    }

    AsyncFunction("getAll") { (prefix: String) -> [String: String] in
      var out: [String: String] = [:]
      for (key, value) in NSUbiquitousKeyValueStore.default.dictionaryRepresentation {
        if key.hasPrefix(prefix), let text = value as? String {
          out[key] = text
        }
      }
      return out
    }

    AsyncFunction("synchronize") { () -> Bool in
      return NSUbiquitousKeyValueStore.default.synchronize()
    }
  }

  private func startObserving() {
    if observer != nil {
      return
    }
    observer = NotificationCenter.default.addObserver(
      forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification,
      object: NSUbiquitousKeyValueStore.default,
      queue: nil
    ) { [weak self] note in
      let reason = (note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? NSNumber)?.intValue ?? -1
      let keys = (note.userInfo?[NSUbiquitousKeyValueStoreChangedKeysKey] as? [String]) ?? []
      self?.sendEvent("onChange", [
        "reason": reason,
        "keys": keys
      ])
    }
    NSUbiquitousKeyValueStore.default.synchronize()
  }

  private func stopObserving() {
    if let observer = observer {
      NotificationCenter.default.removeObserver(observer)
    }
    observer = nil
  }
}
