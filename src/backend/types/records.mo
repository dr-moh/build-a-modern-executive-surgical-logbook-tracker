import Principal "mo:core/Principal";
import Common "common";

module {
  public type TrainingAttachment = {
    owner : Principal;
    institutionId : Common.InstitutionId;
    id : Common.AttachmentId;
    startMonth : Text;
    finishMonth : Text;
    hospital : Text;
    speciality : Text;
    consultantName : Text;
    consultantSignature : Text;
  };

  public type TrainingAttachmentInput = {
    institutionId : Common.InstitutionId;
    startMonth : Text;
    finishMonth : Text;
    hospital : Text;
    speciality : Text;
    consultantName : Text;
    consultantSignature : Text;
  };

  public type AcademicActivity = {
    owner : Principal;
    institutionId : Common.InstitutionId;
    id : Common.ActivityId;
    course : Text;
    date : Text;
    place : Text;
    courseDirector : Text;
  };

  public type AcademicActivityInput = {
    institutionId : Common.InstitutionId;
    course : Text;
    date : Text;
    place : Text;
    courseDirector : Text;
  };
};
