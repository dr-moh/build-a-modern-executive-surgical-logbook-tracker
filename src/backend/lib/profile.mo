import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/profile";

module {
  public type InstitutionError = {
    #notFound : Common.InstitutionId;
    #proRequired;
    #invalidInput : Text;
  };

  public func getProfile(profiles : Map.Map<Principal, Types.ResidentProfile>, caller : Principal) : ?Types.ResidentProfile {
    profiles.get(caller);
  };

  public func saveProfile(profiles : Map.Map<Principal, Types.ResidentProfile>, caller : Principal, profile : Types.ResidentProfile) : () {
    let stored : Types.ResidentProfile = { profile with owner = caller; updatedAt = Time.now() };
    profiles.add(caller, stored);
  };

  public func isPro(proState : Types.ProState, caller : Principal) : Bool {
    proState.pro.get(caller) ?? false;
  };

  public func setPro(proState : Types.ProState, caller : Principal, value : Bool) : () {
    proState.pro.add(caller, value);
  };

  // Remember which principal started a Stripe checkout session so the
  // confirmation step can grant Pro to the right account.
  public func rememberCheckout(checkoutState : Types.CheckoutState, sessionId : Text, caller : Principal) : () {
    checkoutState.sessions.add(sessionId, caller);
  };

  public func checkoutOwner(checkoutState : Types.CheckoutState, sessionId : Text) : ?Principal {
    checkoutState.sessions.get(sessionId);
  };

  public func callerInstitutions(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    caller : Principal,
  ) : Map.Map<Common.InstitutionId, Types.InstitutionProfile> {
    switch (institutions.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let fresh = Map.empty<Common.InstitutionId, Types.InstitutionProfile>();
        institutions.add(caller, fresh);
        fresh;
      };
    };
  };

  public func listInstitutions(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    caller : Principal,
  ) : [Types.InstitutionProfile] {
    switch (institutions.get(caller)) {
      case (?mine) { mine.values().toArray() };
      case (null) { [] };
    };
  };

  public func getInstitution(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    caller : Principal,
    id : Common.InstitutionId,
  ) : ?Types.InstitutionProfile {
    switch (institutions.get(caller)) {
      case (?mine) { mine.get(id) };
      case (null) { null };
    };
  };

  public func getActiveInstitution(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    activeInstitution : Map.Map<Principal, Common.InstitutionId>,
    caller : Principal,
  ) : ?Types.InstitutionProfile {
    let id = activeInstitution.get(caller) ?? 0;
    getInstitution(institutions, caller, id);
  };

  public func createInstitution(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    activeInstitution : Map.Map<Principal, Common.InstitutionId>,
    institutionState : Types.InstitutionState,
    proState : Types.ProState,
    caller : Principal,
    input : Types.InstitutionProfileInput,
  ) : { #ok : Types.InstitutionProfile; #err : InstitutionError } {
    let mine = callerInstitutions(institutions, caller);
    if (mine.size() >= 1 and not isPro(proState, caller)) {
      return #err(#proRequired);
    };
    let id = institutionState.nextInstitutionId;
    institutionState.nextInstitutionId := id + 1;
    let record : Types.InstitutionProfile = {
      id;
      country = input.country;
      universityName = input.universityName;
      primaryHospital = input.primaryHospital;
      secondaryHeader = input.secondaryHeader;
      residentName = input.residentName;
      residentIdNo = input.residentIdNo;
      specialty = input.specialty;
      pgyLevel = input.pgyLevel;
      academicYear = input.academicYear;
      dateFormat = input.dateFormat;
      pageSize = input.pageSize;
      roleLegend = input.roleLegend;
      rotations = input.rotations;
      updatedAt = Time.now();
    };
    mine.add(id, record);
    if (not activeInstitution.containsKey(caller)) {
      activeInstitution.add(caller, id);
    };
    #ok(record);
  };

  public func updateInstitution(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    caller : Principal,
    id : Common.InstitutionId,
    input : Types.InstitutionProfileInput,
  ) : { #ok : Types.InstitutionProfile; #err : InstitutionError } {
    switch (institutions.get(caller)) {
      case (?mine) {
        switch (mine.get(id)) {
          case (?_) {
            let updated : Types.InstitutionProfile = {
              id;
              country = input.country;
              universityName = input.universityName;
              primaryHospital = input.primaryHospital;
              secondaryHeader = input.secondaryHeader;
              residentName = input.residentName;
              residentIdNo = input.residentIdNo;
              specialty = input.specialty;
              pgyLevel = input.pgyLevel;
              academicYear = input.academicYear;
              dateFormat = input.dateFormat;
              pageSize = input.pageSize;
              roleLegend = input.roleLegend;
              rotations = input.rotations;
              updatedAt = Time.now();
            };
            mine.add(id, updated);
            #ok(updated);
          };
          case (null) { #err(#notFound(id)) };
        };
      };
      case (null) { #err(#notFound(id)) };
    };
  };

  public func setActiveInstitution(
    institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
    activeInstitution : Map.Map<Principal, Common.InstitutionId>,
    caller : Principal,
    id : Common.InstitutionId,
  ) : { #ok : Types.InstitutionProfile; #err : InstitutionError } {
    switch (institutions.get(caller)) {
      case (?mine) {
        switch (mine.get(id)) {
          case (?profile) {
            activeInstitution.add(caller, id);
            #ok(profile);
          };
          case (null) { #err(#notFound(id)) };
        };
      };
      case (null) { #err(#notFound(id)) };
    };
  };
};
