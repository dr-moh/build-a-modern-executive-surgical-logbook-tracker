import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";

module {
  type Timestamp = Int;
  type CaseId = Nat;
  type ColumnId = Nat;
  type AttachmentId = Nat;
  type ActivityId = Nat;

  type RotationHospital = {
    id : Nat;
    name : Text;
    speciality : Text;
  };

  type ResidentProfile = {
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

  type CaseRecord = {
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

  type CustomColumn = {
    owner : Principal;
    id : ColumnId;
    header : Text;
    order : Nat;
    visible : Bool;
  };

  type TrainingAttachment = {
    owner : Principal;
    id : AttachmentId;
    startMonth : Text;
    finishMonth : Text;
    hospital : Text;
    speciality : Text;
    consultantName : Text;
    consultantSignature : Text;
  };

  type AcademicActivity = {
    owner : Principal;
    id : ActivityId;
    course : Text;
    date : Text;
    place : Text;
    courseDirector : Text;
  };

  type CaseState = {
    var nextCaseId : Nat;
    var nextColumnId : Nat;
  };

  type RecordState = {
    var nextAttachmentId : Nat;
    var nextActivityId : Nat;
  };

  public type OldActor = {};

  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    profiles : Map.Map<Principal, ResidentProfile>;
    cases : Map.Map<Principal, Map.Map<CaseId, CaseRecord>>;
    columns : Map.Map<Principal, Map.Map<ColumnId, CustomColumn>>;
    attachments : Map.Map<Principal, Map.Map<AttachmentId, TrainingAttachment>>;
    activities : Map.Map<Principal, Map.Map<ActivityId, AcademicActivity>>;
    caseState : CaseState;
    recordState : RecordState;
  };

  public func migration(_ : OldActor) : NewActor {
    {
      accessControlState = AccessControl.initState();
      profiles = Map.empty();
      cases = Map.empty();
      columns = Map.empty();
      attachments = Map.empty();
      activities = Map.empty();
      caseState = { var nextCaseId = 0; var nextColumnId = 0 };
      recordState = { var nextAttachmentId = 0; var nextActivityId = 0 };
    };
  };
};
