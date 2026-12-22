import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/cases";

module {
  public type CaseState = {
    var nextCaseId : Nat;
    var nextColumnId : Nat;
    var nextProcedureGroupId : Nat;
  };

  func callerCases(
    cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
    caller : Principal,
  ) : Map.Map<Common.CaseId, Types.CaseRecord> {
    switch (cases.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let fresh = Map.empty<Common.CaseId, Types.CaseRecord>();
        cases.add(caller, fresh);
        fresh;
      };
    };
  };

  func callerColumns(
    columns : Map.Map<Principal, Map.Map<Common.ColumnId, Types.CustomColumn>>,
    caller : Principal,
  ) : Map.Map<Common.ColumnId, Types.CustomColumn> {
    switch (columns.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let fresh = Map.empty<Common.ColumnId, Types.CustomColumn>();
        columns.add(caller, fresh);
        fresh;
      };
    };
  };

  public func listCases(
    cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
    caller : Principal,
    institutionId : Common.InstitutionId,
  ) : [Types.CaseRecord] {
    switch (cases.get(caller)) {
      case (?mine) { mine.values().filter(func(c) = c.institutionId == institutionId).toArray() };
      case (null) { [] };
    };
  };

  public func addCase(
    cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
    state : CaseState,
    caller : Principal,
    institutionId : Common.InstitutionId,
    input : Types.CaseInput,
  ) : Types.CaseRecord {
    let mine = callerCases(cases, caller);
    let id = state.nextCaseId;
    state.nextCaseId := id + 1;
    let now = Time.now();
    let record : Types.CaseRecord = {
      owner = caller;
      institutionId;
      id;
      seqNo = input.seqNo;
      date = input.date;
      mrn = input.mrn;
      age = input.age;
      sex = input.sex;
      diagnosis = input.diagnosis;
      procedure = input.procedure;
      procedureGroup = input.procedureGroup;
      involvement = input.involvement;
      emergency = input.emergency;
      outcome = input.outcome;
      signature = input.signature;
      pearls = input.pearls;
      rotationId = input.rotationId;
      monthKey = input.monthKey;
      customValues = input.customValues;
      createdAt = now;
      updatedAt = now;
    };
    mine.add(id, record);
    record;
  };

  public func updateCase(
    cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
    caller : Principal,
    id : Common.CaseId,
    input : Types.CaseInput,
  ) : ?Types.CaseRecord {
    switch (cases.get(caller)) {
      case (?mine) {
        switch (mine.get(id)) {
          case (?existing) {
            let updated : Types.CaseRecord = {
              owner = existing.owner;
              institutionId = existing.institutionId;
              id = existing.id;
              seqNo = input.seqNo;
              date = input.date;
              mrn = input.mrn;
              age = input.age;
              sex = input.sex;
              diagnosis = input.diagnosis;
              procedure = input.procedure;
              procedureGroup = input.procedureGroup;
              involvement = input.involvement;
              emergency = input.emergency;
              outcome = input.outcome;
              signature = input.signature;
              pearls = input.pearls;
              rotationId = input.rotationId;
              monthKey = input.monthKey;
              customValues = input.customValues;
              createdAt = existing.createdAt;
              updatedAt = Time.now();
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

  public func deleteCase(
    cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
    caller : Principal,
    id : Common.CaseId,
  ) : Bool {
    switch (cases.get(caller)) {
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

  public func listColumns(
    columns : Map.Map<Principal, Map.Map<Common.ColumnId, Types.CustomColumn>>,
    caller : Principal,
    institutionId : Common.InstitutionId,
  ) : [Types.CustomColumn] {
    switch (columns.get(caller)) {
      case (?mine) { mine.values().filter(func(c) = c.institutionId == institutionId).toArray() };
      case (null) { [] };
    };
  };

  public func addColumn(
    columns : Map.Map<Principal, Map.Map<Common.ColumnId, Types.CustomColumn>>,
    state : CaseState,
    caller : Principal,
    institutionId : Common.InstitutionId,
    input : Types.CustomColumnInput,
  ) : Types.CustomColumn {
    let mine = callerColumns(columns, caller);
    let id = state.nextColumnId;
    state.nextColumnId := id + 1;
    let record : Types.CustomColumn = {
      owner = caller;
      institutionId;
      id;
      header = input.header;
      order = input.order;
      visible = input.visible;
    };
    mine.add(id, record);
    record;
  };

  public func updateColumn(
    columns : Map.Map<Principal, Map.Map<Common.ColumnId, Types.CustomColumn>>,
    caller : Principal,
    id : Common.ColumnId,
    input : Types.CustomColumnInput,
  ) : ?Types.CustomColumn {
    switch (columns.get(caller)) {
      case (?mine) {
        switch (mine.get(id)) {
          case (?_) {
            let updated : Types.CustomColumn = {
              owner = caller;
              institutionId = input.institutionId;
              id;
              header = input.header;
              order = input.order;
              visible = input.visible;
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

  public func deleteColumn(
    columns : Map.Map<Principal, Map.Map<Common.ColumnId, Types.CustomColumn>>,
    caller : Principal,
    id : Common.ColumnId,
  ) : Bool {
    switch (columns.get(caller)) {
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

  func callerGroups(
    procedureGroups : Map.Map<Principal, Map.Map<Common.ProcedureGroupId, Types.ProcedureGroup>>,
    caller : Principal,
  ) : Map.Map<Common.ProcedureGroupId, Types.ProcedureGroup> {
    switch (procedureGroups.get(caller)) {
      case (?existing) { existing };
      case (null) {
        let fresh = Map.empty<Common.ProcedureGroupId, Types.ProcedureGroup>();
        procedureGroups.add(caller, fresh);
        fresh;
      };
    };
  };

  public func listProcedureGroups(
    procedureGroups : Map.Map<Principal, Map.Map<Common.ProcedureGroupId, Types.ProcedureGroup>>,
    caller : Principal,
    institutionId : Common.InstitutionId,
  ) : [Types.ProcedureGroup] {
    switch (procedureGroups.get(caller)) {
      case (?mine) { mine.values().filter(func(g) = g.institutionId == institutionId).toArray() };
      case (null) { [] };
    };
  };

  public func addProcedureGroup(
    procedureGroups : Map.Map<Principal, Map.Map<Common.ProcedureGroupId, Types.ProcedureGroup>>,
    state : CaseState,
    caller : Principal,
    institutionId : Common.InstitutionId,
    input : Types.ProcedureGroupInput,
  ) : Types.ProcedureGroup {
    let mine = callerGroups(procedureGroups, caller);
    let id = state.nextProcedureGroupId;
    state.nextProcedureGroupId := id + 1;
    let record : Types.ProcedureGroup = {
      owner = caller;
      institutionId;
      id;
      name = input.name;
      order = input.order;
    };
    mine.add(id, record);
    record;
  };

  public func deleteProcedureGroup(
    procedureGroups : Map.Map<Principal, Map.Map<Common.ProcedureGroupId, Types.ProcedureGroup>>,
    caller : Principal,
    id : Common.ProcedureGroupId,
  ) : Bool {
    switch (procedureGroups.get(caller)) {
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

  public func addCasesBatch(
    cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
    state : CaseState,
    caller : Principal,
    institutionId : Common.InstitutionId,
    rotationId : Nat,
    inputs : [Types.CaseInput],
  ) : [Types.CaseRecord] {
    let mine = callerCases(cases, caller);
    let now = Time.now();
    inputs.map(
      func(input) {
        let id = state.nextCaseId;
        state.nextCaseId := id + 1;
        let record : Types.CaseRecord = {
          owner = caller;
          institutionId;
          id;
          seqNo = input.seqNo;
          date = input.date;
          mrn = input.mrn;
          age = input.age;
          sex = input.sex;
          diagnosis = input.diagnosis;
          procedure = input.procedure;
          procedureGroup = input.procedureGroup;
          involvement = input.involvement;
          emergency = input.emergency;
          outcome = input.outcome;
          signature = input.signature;
          pearls = input.pearls;
          rotationId;
          monthKey = input.monthKey;
          customValues = input.customValues;
          createdAt = now;
          updatedAt = now;
        };
        mine.add(id, record);
        record;
      }
    );
  };
};
