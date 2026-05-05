import BaseToCore "BaseToCore";
import OrderedMap "mo:base/OrderedMap";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

module {
  type OldActor = {
    var userSettings : OrderedMap.Map<Principal, Bool>;
  };

  type NewActor = {
    var userSettings : Map.Map<Principal, Bool>;
  };

  public func run(old : OldActor) : NewActor {
    {
      var userSettings = BaseToCore.migrateOrderedMap<Principal, Bool>(old.userSettings);
    };
  };
};
