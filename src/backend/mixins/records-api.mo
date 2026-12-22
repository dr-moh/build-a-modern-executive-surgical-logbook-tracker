import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import Types "../types/records";
import RecordsLib "../lib/records";

mixin (
  accessControlState : AccessControl.AccessControlState,
  attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, Types.TrainingAttachment>>,
  activities : Map.Map<Principal, Map.Map<Common.ActivityId, Types.AcademicActivity>>,
  recordState : RecordsLib.RecordState,
  activeInstitution : Map.Map<Principal, Common.InstitutionId>,
) {
  func recordsActiveInstitutionOf(caller : Principal) : Common.InstitutionId {
    switch (activeInstitution.get(caller)) {
      case (?id) { id };
      case (null) { 0 };
    };
  };

  public query ({ caller }) func listTrainingAttachments() : async [Types.TrainingAttachment] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.listAttachments(attachments, caller, recordsActiveInstitutionOf(caller));
  };

  public shared ({ caller }) func addTrainingAttachment(input : Types.TrainingAttachmentInput) : async Types.TrainingAttachment {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.addAttachment(attachments, recordState, caller, recordsActiveInstitutionOf(caller), input);
  };

  public shared ({ caller }) func updateTrainingAttachment(id : Common.AttachmentId, input : Types.TrainingAttachmentInput) : async ?Types.TrainingAttachment {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.updateAttachment(attachments, caller, id, input);
  };

  public shared ({ caller }) func deleteTrainingAttachment(id : Common.AttachmentId) : async Bool {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.deleteAttachment(attachments, caller, id);
  };

  public query ({ caller }) func listAcademicActivities() : async [Types.AcademicActivity] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.listActivities(activities, caller, recordsActiveInstitutionOf(caller));
  };

  public shared ({ caller }) func addAcademicActivity(input : Types.AcademicActivityInput) : async Types.AcademicActivity {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.addActivity(activities, recordState, caller, recordsActiveInstitutionOf(caller), input);
  };

  public shared ({ caller }) func updateAcademicActivity(id : Common.ActivityId, input : Types.AcademicActivityInput) : async ?Types.AcademicActivity {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.updateActivity(activities, caller, id, input);
  };

  public shared ({ caller }) func deleteAcademicActivity(id : Common.ActivityId) : async Bool {
    ignore AccessControl.getUserRole(accessControlState, caller);
    RecordsLib.deleteActivity(activities, caller, id);
  };
};
