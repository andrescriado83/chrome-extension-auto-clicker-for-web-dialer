import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Migration "migration";

(with migration = Migration.run)
actor AutoClicker {
  var userSettings = Map.empty<Principal, Bool>();

  public shared ({ caller }) func setAutoClickerEnabled(enabled : Bool) : async () {
    userSettings.add(caller, enabled);
  };

  public shared ({ caller }) func isAutoClickerEnabled() : async Bool {
    switch (userSettings.get(caller)) {
      case (?enabled) enabled;
      case null false;
    };
  };

  public query func getAllUserSettings() : async [(Principal, Bool)] {
    userSettings.toArray();
  };
};
