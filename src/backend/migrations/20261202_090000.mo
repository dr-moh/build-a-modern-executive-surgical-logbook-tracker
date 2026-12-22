import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";

module {
  type Timestamp = Int;
  type CaseId = Nat;
  type ColumnId = Nat;
  type AttachmentId = Nat;
  type ActivityId = Nat;
  type ProcedureGroupId = Nat;
  type InstitutionId = Nat;

  type RotationHospital = {
    id : Nat;
    name : Text;
    speciality : Text;
  };

  // ---- Old shapes (previous deployed version) ----

  type OldResidentProfile = {
    owner : Principal;
    universityName : Text;
    bilingualHeader : Bool;
    primaryHospital : Text;
    residentName : Text;
    residentIdNo : Text;
    academicYear : Text;
    pgyLevel : Text;
    rotations : [RotationHospital];
    updatedAt : Timestamp;
  };

  type Sex = { #M; #F };

  type OldCaseRecord = {
    owner : Principal;
    id : CaseId;
    seqNo : Nat;
    date : Text;
    mrn : Text;
    age : Text;
    sex : Sex;
    diagnosis : Text;
    procedure : Text;
    procedureGroup : Text;
    involvement : Nat;
    emergency : Bool;
    outcome : Text;
    signature : Text;
    pearls : Text;
    rotationId : Nat;
    monthKey : Text;
    customValues : [(ColumnId, Text)];
    createdAt : Timestamp;
    updatedAt : Timestamp;
  };

  type OldCustomColumn = {
    owner : Principal;
    id : ColumnId;
    header : Text;
    order : Nat;
    visible : Bool;
  };

  type OldProcedureGroup = {
    owner : Principal;
    id : ProcedureGroupId;
    name : Text;
    order : Nat;
  };

  type OldTrainingAttachment = {
    owner : Principal;
    id : AttachmentId;
    startMonth : Text;
    finishMonth : Text;
    hospital : Text;
    speciality : Text;
    consultantName : Text;
    consultantSignature : Text;
  };

  type OldAcademicActivity = {
    owner : Principal;
    id : ActivityId;
    course : Text;
    date : Text;
    place : Text;
    courseDirector : Text;
  };

  type OldCaseState = {
    var nextCaseId : Nat;
    var nextColumnId : Nat;
    var nextProcedureGroupId : Nat;
  };

  type RecordState = {
    var nextAttachmentId : Nat;
    var nextActivityId : Nat;
  };

  // ---- New shapes ----

  type DateFormat = { #DMY; #MDY };
  type PageSize = { #A4; #Letter };

  type InstitutionProfile = {
    id : InstitutionId;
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
    updatedAt : Timestamp;
  };

  type NewCaseRecord = {
    owner : Principal;
    institutionId : InstitutionId;
    id : CaseId;
    seqNo : Nat;
    date : Text;
    mrn : Text;
    age : Text;
    sex : Sex;
    diagnosis : Text;
    procedure : Text;
    procedureGroup : Text;
    involvement : Nat;
    emergency : Bool;
    outcome : Text;
    signature : Text;
    pearls : Text;
    rotationId : Nat;
    monthKey : Text;
    customValues : [(ColumnId, Text)];
    createdAt : Timestamp;
    updatedAt : Timestamp;
  };

  type NewCustomColumn = {
    owner : Principal;
    institutionId : InstitutionId;
    id : ColumnId;
    header : Text;
    order : Nat;
    visible : Bool;
  };

  type NewProcedureGroup = {
    owner : Principal;
    institutionId : InstitutionId;
    id : ProcedureGroupId;
    name : Text;
    order : Nat;
  };

  type NewTrainingAttachment = {
    owner : Principal;
    institutionId : InstitutionId;
    id : AttachmentId;
    startMonth : Text;
    finishMonth : Text;
    hospital : Text;
    speciality : Text;
    consultantName : Text;
    consultantSignature : Text;
  };

  type NewAcademicActivity = {
    owner : Principal;
    institutionId : InstitutionId;
    id : ActivityId;
    course : Text;
    date : Text;
    place : Text;
    courseDirector : Text;
  };

  type InstitutionState = {
    var nextInstitutionId : Nat;
  };

  type ProState = {
    var pro : Map.Map<Principal, Bool>;
  };

  type CheckoutState = {
    var sessions : Map.Map<Text, Principal>;
  };

  type StripeConfiguration = {
    secretKey : Text;
    allowedCountries : [Text];
  };

  type StripeState = {
    var configuration : ?StripeConfiguration;
  };

  public type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    profiles : Map.Map<Principal, OldResidentProfile>;
    cases : Map.Map<Principal, Map.Map<CaseId, OldCaseRecord>>;
    columns : Map.Map<Principal, Map.Map<ColumnId, OldCustomColumn>>;
    procedureGroups : Map.Map<Principal, Map.Map<ProcedureGroupId, OldProcedureGroup>>;
    attachments : Map.Map<Principal, Map.Map<AttachmentId, OldTrainingAttachment>>;
    activities : Map.Map<Principal, Map.Map<ActivityId, OldAcademicActivity>>;
    caseState : OldCaseState;
    recordState : RecordState;
  };

  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    profiles : Map.Map<Principal, OldResidentProfile>;
    institutions : Map.Map<Principal, Map.Map<InstitutionId, InstitutionProfile>>;
    activeInstitution : Map.Map<Principal, InstitutionId>;
    proState : ProState;
    cases : Map.Map<Principal, Map.Map<CaseId, NewCaseRecord>>;
    columns : Map.Map<Principal, Map.Map<ColumnId, NewCustomColumn>>;
    procedureGroups : Map.Map<Principal, Map.Map<ProcedureGroupId, NewProcedureGroup>>;
    attachments : Map.Map<Principal, Map.Map<AttachmentId, NewTrainingAttachment>>;
    activities : Map.Map<Principal, Map.Map<ActivityId, NewAcademicActivity>>;
    caseState : OldCaseState;
    recordState : RecordState;
    institutionState : InstitutionState;
    checkoutState : CheckoutState;
    stripeState : StripeState;
  };

  // Every pre-existing record belongs to the trainee's first institution (id 0).
  let firstInstitution : InstitutionId = 0;

  func toInstitution(profile : OldResidentProfile) : InstitutionProfile {
    {
      id = firstInstitution;
      country = "";
      universityName = profile.universityName;
      primaryHospital = profile.primaryHospital;
      secondaryHeader = if (profile.bilingualHeader) { profile.universityName } else { "" };
      residentName = profile.residentName;
      residentIdNo = profile.residentIdNo;
      specialty = "";
      pgyLevel = profile.pgyLevel;
      academicYear = profile.academicYear;
      dateFormat = #DMY;
      pageSize = #A4;
      roleLegend = "1 = Primary Surgeon | 2 = 1st Assistant | 3 = 2nd Assistant | 4 = Observer | E = Emergency";
      rotations = profile.rotations;
      updatedAt = profile.updatedAt;
    };
  };

  public func migration(old : OldActor) : NewActor {
    let institutions = old.profiles.map<Principal, OldResidentProfile, Map.Map<InstitutionId, InstitutionProfile>>(
      func(_owner, profile) {
        let inner = Map.empty<InstitutionId, InstitutionProfile>();
        inner.add(firstInstitution, toInstitution(profile));
        inner;
      }
    );
    let activeInstitution = old.profiles.map<Principal, OldResidentProfile, InstitutionId>(
      func(_owner, _profile) { firstInstitution }
    );
    let cases = old.cases.map<Principal, Map.Map<CaseId, OldCaseRecord>, Map.Map<CaseId, NewCaseRecord>>(
      func(_owner, inner) {
        inner.map(
          func(_id, c) { { c with institutionId = firstInstitution } }
        );
      }
    );
    let columns = old.columns.map<Principal, Map.Map<ColumnId, OldCustomColumn>, Map.Map<ColumnId, NewCustomColumn>>(
      func(_owner, inner) {
        inner.map(
          func(_id, c) { { c with institutionId = firstInstitution } }
        );
      }
    );
    let procedureGroups = old.procedureGroups.map<Principal, Map.Map<ProcedureGroupId, OldProcedureGroup>, Map.Map<ProcedureGroupId, NewProcedureGroup>>(
      func(_owner, inner) {
        inner.map(
          func(_id, g) { { g with institutionId = firstInstitution } }
        );
      }
    );
    let attachments = old.attachments.map<Principal, Map.Map<AttachmentId, OldTrainingAttachment>, Map.Map<AttachmentId, NewTrainingAttachment>>(
      func(_owner, inner) {
        inner.map(
          func(_id, a) { { a with institutionId = firstInstitution } }
        );
      }
    );
    let activities = old.activities.map<Principal, Map.Map<ActivityId, OldAcademicActivity>, Map.Map<ActivityId, NewAcademicActivity>>(
      func(_owner, inner) {
        inner.map(
          func(_id, a) { { a with institutionId = firstInstitution } }
        );
      }
    );
    {
      accessControlState = old.accessControlState;
      profiles = old.profiles;
      institutions;
      activeInstitution;
      proState = { var pro = Map.empty() };
      cases;
      columns;
      procedureGroups;
      attachments;
      activities;
      caseState = old.caseState;
      recordState = old.recordState;
      institutionState = { var nextInstitutionId = 1 };
      checkoutState = { var sessions = Map.empty() };
      stripeState = { var configuration = null };
    };
  };
};
