import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import Types "../types/cases";
import CasesLib "../lib/cases";

mixin (
  accessControlState : AccessControl.AccessControlState,
  cases : Map.Map<Principal, Map.Map<Common.CaseId, Types.CaseRecord>>,
  columns : Map.Map<Principal, Map.Map<Common.ColumnId, Types.CustomColumn>>,
  procedureGroups : Map.Map<Principal, Map.Map<Common.ProcedureGroupId, Types.ProcedureGroup>>,
  caseState : CasesLib.CaseState,
  activeInstitution : Map.Map<Principal, Common.InstitutionId>,
) {
  func activeInstitutionOf(caller : Principal) : Common.InstitutionId {
    switch (activeInstitution.get(caller)) {
      case (?id) { id };
      case (null) { 0 };
    };
  };

  public query ({ caller }) func listCases() : async [Types.CaseRecord] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.listCases(cases, caller, activeInstitutionOf(caller));
  };

  public shared ({ caller }) func addCase(input : Types.CaseInput) : async Types.CaseRecord {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.addCase(cases, caseState, caller, activeInstitutionOf(caller), input);
  };

  public shared ({ caller }) func updateCase(id : Common.CaseId, input : Types.CaseInput) : async ?Types.CaseRecord {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.updateCase(cases, caller, id, input);
  };

  public shared ({ caller }) func deleteCase(id : Common.CaseId) : async Bool {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.deleteCase(cases, caller, id);
  };

  public query ({ caller }) func listCustomColumns() : async [Types.CustomColumn] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.listColumns(columns, caller, activeInstitutionOf(caller));
  };

  public shared ({ caller }) func addCustomColumn(input : Types.CustomColumnInput) : async Types.CustomColumn {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.addColumn(columns, caseState, caller, activeInstitutionOf(caller), input);
  };

  public shared ({ caller }) func updateCustomColumn(id : Common.ColumnId, input : Types.CustomColumnInput) : async ?Types.CustomColumn {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.updateColumn(columns, caller, id, input);
  };

  public shared ({ caller }) func deleteCustomColumn(id : Common.ColumnId) : async Bool {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.deleteColumn(columns, caller, id);
  };

  public query ({ caller }) func listProcedureGroups() : async [Types.ProcedureGroup] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.listProcedureGroups(procedureGroups, caller, activeInstitutionOf(caller));
  };

  public shared ({ caller }) func addProcedureGroup(input : Types.ProcedureGroupInput) : async Types.ProcedureGroup {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.addProcedureGroup(procedureGroups, caseState, caller, activeInstitutionOf(caller), input);
  };

  public shared ({ caller }) func deleteProcedureGroup(id : Common.ProcedureGroupId) : async Bool {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.deleteProcedureGroup(procedureGroups, caller, id);
  };

  public shared ({ caller }) func addCasesBatch(rotationId : Nat, inputs : [Types.CaseInput]) : async [Types.CaseRecord] {
    ignore AccessControl.getUserRole(accessControlState, caller);
    CasesLib.addCasesBatch(cases, caseState, caller, activeInstitutionOf(caller), rotationId, inputs);
  };
};
