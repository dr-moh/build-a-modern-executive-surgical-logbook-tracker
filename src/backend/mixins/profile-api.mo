import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Stripe "mo:caffeineai-stripe/stripe";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import Types "../types/profile";
import ProfileLib "../lib/profile";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<Principal, Types.ResidentProfile>,
  institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, Types.InstitutionProfile>>,
  activeInstitution : Map.Map<Principal, Common.InstitutionId>,
  proState : Types.ProState,
  institutionState : Types.InstitutionState,
  checkoutState : Types.CheckoutState,
  stripeState : Stripe.StripeState,
  transform : OutCall.Transform,
) {
  public query ({ caller }) func getCallerProfile() : async ?Types.ResidentProfile {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.getProfile(profiles, caller);
  };

  public shared ({ caller }) func saveCallerProfile(profile : Types.ResidentProfile) : async () {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.saveProfile(profiles, caller, profile);
  };

  public query ({ caller }) func listInstitutionProfiles() : async [Types.InstitutionProfile] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.listInstitutions(institutions, caller);
  };

  public query ({ caller }) func getActiveInstitutionProfile() : async ?Types.InstitutionProfile {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.getActiveInstitution(institutions, activeInstitution, caller);
  };

  public shared ({ caller }) func createInstitutionProfile(input : Types.InstitutionProfileInput) : async { #ok : Types.InstitutionProfile; #err : ProfileLib.InstitutionError } {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.createInstitution(institutions, activeInstitution, institutionState, proState, caller, input);
  };

  public shared ({ caller }) func updateInstitutionProfile(id : Common.InstitutionId, input : Types.InstitutionProfileInput) : async { #ok : Types.InstitutionProfile; #err : ProfileLib.InstitutionError } {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.updateInstitution(institutions, caller, id, input);
  };

  public shared ({ caller }) func setActiveInstitutionProfile(id : Common.InstitutionId) : async { #ok : Types.InstitutionProfile; #err : ProfileLib.InstitutionError } {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.setActiveInstitution(institutions, activeInstitution, caller, id);
  };

  public query ({ caller }) func isCallerPro() : async Bool {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.isPro(proState, caller);
  };

  public shared ({ caller }) func markCallerPro() : async () {
    ignore AccessControl.getUserRole(accessControlState, caller);
    ProfileLib.setPro(proState, caller, true);
  };

  // Start a Pro subscription checkout. Returns the raw Stripe checkout session
  // JSON (contains `id` and `url`); the session id is remembered so the
  // confirmation step can grant Pro to this caller.
  public shared ({ caller }) func createProCheckoutSession(successUrl : Text, cancelUrl : Text) : async Text {
    ignore AccessControl.getUserRole(accessControlState, caller);
    let configuration = switch (stripeState.configuration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
    let items : [Stripe.ShoppingItem] = [{
      currency = "usd";
      productName = "Surgical Insights Hub Pro";
      productDescription = "Unlimited institution and fellowship profiles";
      priceInCents = 4999;
      quantity = 1;
    }];
    let reply = await Stripe.createCheckoutSession(configuration, caller, items, successUrl, cancelUrl, transform);
    switch (extractSessionId(reply)) {
      case (?sessionId) { ProfileLib.rememberCheckout(checkoutState, sessionId, caller) };
      case (null) {};
    };
    reply;
  };

  // Confirm a completed checkout and grant Pro to the caller who started it.
  // Idempotent: re-confirming an already-paid session keeps Pro enabled.
  public shared ({ caller }) func confirmProCheckout(sessionId : Text) : async { #ok : Bool; #err : Text } {
    ignore AccessControl.getUserRole(accessControlState, caller);
    let owner = switch (ProfileLib.checkoutOwner(checkoutState, sessionId)) {
      case (null) { return #err("Unknown checkout session") };
      case (?p) { p };
    };
    if (not Principal.equal(owner, caller)) {
      return #err("Checkout session belongs to another caller");
    };
    let configuration = switch (stripeState.configuration) {
      case (null) { return #err("Stripe needs to be first configured") };
      case (?value) { value };
    };
    switch (await Stripe.getSessionStatus(configuration, sessionId, transform)) {
      case (#failed({ error })) { #err(error) };
      case (#completed({ response; userPrincipal = _ })) {
        if (response.contains(#text "\"payment_status\":\"paid\"")) {
          ProfileLib.setPro(proState, caller, true);
          #ok(true);
        } else {
          #err("Payment not completed");
        };
      };
    };
  };

  // Pull the `id` field out of the Stripe checkout session JSON.
  func extractSessionId(jsonText : Text) : ?Text {
    let pattern = "\"id\":\"";
    let parts = jsonText.split(#text pattern);
    switch (parts.next()) {
      case (null) { null };
      case (?_) {
        switch (parts.next()) {
          case (null) { null };
          case (?afterPattern) {
            switch (afterPattern.split(#text "\"").next()) {
              case (?value) { if (value.size() > 0) { ?value } else { null } };
              case (null) { null };
            };
          };
        };
      };
    };
  };
};
