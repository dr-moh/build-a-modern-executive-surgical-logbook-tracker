import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "common";

module {
  public type RotationHospital = {
    id : Nat;
    name : Text;
    speciality : Text;
  };

  public type DateFormat = { #DMY; #MDY };

  public type PageSize = { #A4; #Letter };

  public type InstitutionProfile = {
    id : Common.InstitutionId;
    country : Text;
    universityName : Text;
    primaryHospital : Text;
    secondaryHeader : Text;
    residentName : Text;
    residentIdNo : Text;
    specialty : Text;
    pgyLevel : Text;
    academicYear : Text;
    dateFormat : DateFormat;
    pageSize : PageSize;
    roleLegend : Text;
    rotations : [RotationHospital];
    updatedAt : Common.Timestamp;
  };

  public type InstitutionProfileInput = {
    country : Text;
    universityName : Text;
    primaryHospital : Text;
    secondaryHeader : Text;
    residentName : Text;
    residentIdNo : Text;
    specialty : Text;
    pgyLevel : Text;
    academicYear : Text;
    dateFormat : DateFormat;
    pageSize : PageSize;
    roleLegend : Text;
    rotations : [RotationHospital];
  };

  public type ResidentProfile = {
    owner : Principal;
    universityName : Text;
    bilingualHeader : Bool;
    primaryHospital : Text;
    residentName : Text;
    residentIdNo : Text;
    academicYear : Text;
    pgyLevel : Text;
    rotations : [RotationHospital];
    updatedAt : Common.Timestamp;
  };

  public type InstitutionState = {
    var nextInstitutionId : Nat;
  };

  public type ProState = {
    var pro : Map.Map<Principal, Bool>;
  };

  // Stripe checkout session id -> the principal that started the checkout.
  public type CheckoutState = {
    var sessions : Map.Map<Text, Principal>;
  };
};
