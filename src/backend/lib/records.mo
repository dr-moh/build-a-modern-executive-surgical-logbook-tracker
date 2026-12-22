import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/records";

module {
  public type RecordState = {
    var nextAttachmentId : Nat;
    var nextActivityId : Nat;
  };

  func callerAttachments(
    attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, Types.TrainingAttachment>>,
    caller : Principal,
  ) : Map.Map<Common.AttachmentId, Types.TrainingAttachment> {
    switch (attachments.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let fresh = Map.empty<Common.AttachmentId, Types.TrainingAttachment>();
        attachments.add(caller, fresh);
        fresh;
      };
    };
  };

  func callerActivities(
    activities : Map.Map<Principal, Map.Map<Common.ActivityId, Types.AcademicActivity>>,
    caller : Principal,
  ) : Map.Map<Common.ActivityId, Types.AcademicActivity> {
    switch (activities.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let fresh = Map.empty<Common.ActivityId, Types.AcademicActivity>();
        activities.add(caller, fresh);
        fresh;
      };
    };
  };

  public func listAttachments(
    attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, Types.TrainingAttachment>>,
    caller : Principal,
    institutionId : Common.InstitutionId,
  ) : [Types.TrainingAttachment] {
    switch (attachments.get(caller)) {
      case (?mine) { mine.values().filter(func(a) = a.institutionId == institutionId).toArray() };
      case (null) { [] };
    };
  };

  public func addAttachment(
    attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, Types.TrainingAttachment>>,
    state : RecordState,
    caller : Principal,
    institutionId : Common.InstitutionId,
    input : Types.TrainingAttachmentInput,
  ) : Types.TrainingAttachment {
    let mine = callerAttachments(attachments, caller);
    let id = state.nextAttachmentId;
    state.nextAttachmentId := id + 1;
    let record : Types.TrainingAttachment = {
      owner = caller;
      institutionId;
      id;
      startMonth = input.startMonth;
      finishMonth = input.finishMonth;
      hospital = input.hospital;
      speciality = input.speciality;
      consultantName = input.consultantName;
      consultantSignature = input.consultantSignature;
    };
    mine.add(id, record);
    record;
  };

  public func updateAttachment(
    attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, Types.TrainingAttachment>>,
    caller : Principal,
    id : Common.AttachmentId,
    input : Types.TrainingAttachmentInput,
  ) : ?Types.TrainingAttachment {
    switch (attachments.get(caller)) {
      case (?mine) {
        switch (mine.get(id)) {
          case (?_) {
            let updated : Types.TrainingAttachment = {
              owner = caller;
              institutionId = input.institutionId;
              id;
              startMonth = input.startMonth;
              finishMonth = input.finishMonth;
              hospital = input.hospital;
              speciality = input.speciality;
              consultantName = input.consultantName;
              consultantSignature = input.consultantSignature;
            };
            mine.add(id, updated);
            ?updated;
          };
          case (null) { null };
        };
      };
      case (null) { null };
    };
  };

  public func deleteAttachment(
    attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, Types.TrainingAttachment>>,
    caller : Principal,
    id : Common.AttachmentId,
  ) : Bool {
    switch (attachments.get(caller)) {
      case (?mine) {
        if (mine.containsKey(id)) {
          mine.remove(id);
          true;
        } else {
          false;
        };
      };
      case (null) { false };
    };
  };

  public func listActivities(
    activities : Map.Map<Principal, Map.Map<Common.ActivityId, Types.AcademicActivity>>,
    caller : Principal,
    institutionId : Common.InstitutionId,
  ) : [Types.AcademicActivity] {
    switch (activities.get(caller)) {
      case (?mine) { mine.values().filter(func(a) = a.institutionId == institutionId).toArray() };
      case (null) { [] };
    };
  };

  public func addActivity(
    activities : Map.Map<Principal, Map.Map<Common.ActivityId, Types.AcademicActivity>>,
    state : RecordState,
    caller : Principal,
    institutionId : Common.InstitutionId,
    input : Types.AcademicActivityInput,
  ) : Types.AcademicActivity {
    let mine = callerActivities(activities, caller);
    let id = state.nextActivityId;
    state.nextActivityId := id + 1;
    let record : Types.AcademicActivity = {
      owner = caller;
      institutionId;
      id;
      course = input.course;
      date = input.date;
      place = input.place;
      courseDirector = input.courseDirector;
    };
    mine.add(id, record);
    record;
  };

  public func updateActivity(
    activities : Map.Map<Principal, Map.Map<Common.ActivityId, Types.AcademicActivity>>,
    caller : Principal,
    id : Common.ActivityId,
    input : Types.AcademicActivityInput,
  ) : ?Types.AcademicActivity {
    switch (activities.get(caller)) {
      case (?mine) {
        switch (mine.get(id)) {
          case (?_) {
            let updated : Types.AcademicActivity = {
              owner = caller;
              institutionId = input.institutionId;
              id;
              course = input.course;
              date = input.date;
              place = input.place;
              courseDirector = input.courseDirector;
            };
            mine.add(id, updated);
            ?updated;
          };
          case (null) { null };
        };
      };
      case (null) { null };
    };
  };

  public func deleteActivity(
    activities : Map.Map<Principal, Map.Map<Common.ActivityId, Types.AcademicActivity>>,
    caller : Principal,
    id : Common.ActivityId,
  ) : Bool {
    switch (activities.get(caller)) {
      case (?mine) {
        if (mine.containsKey(id)) {
          mine.remove(id);
          true;
        } else {
          false;
        };
      };
      case (null) { false };
    };
  };
};
