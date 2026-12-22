import Principal "mo:core/Principal";
import Common "common";

module {
  public type Sex = { #M; #F };

  public type CaseRecord = {
    owner : Principal;
    institutionId : Common.InstitutionId;
    id : Common.CaseId;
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
    customValues : [(Common.ColumnId, Text)];
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type CaseInput = {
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
    customValues : [(Common.ColumnId, Text)];
  };

  public type CustomColumn = {
    owner : Principal;
    institutionId : Common.InstitutionId;
    id : Common.ColumnId;
    header : Text;
    order : Nat;
    visible : Bool;
  };

  public type CustomColumnInput = {
    institutionId : Common.InstitutionId;
    header : Text;
    order : Nat;
    visible : Bool;
  };

  public type ProcedureGroup = {
    owner : Principal;
    institutionId : Common.InstitutionId;
    id : Common.ProcedureGroupId;
    name : Text;
    order : Nat;
  };

  public type ProcedureGroupInput = {
    institutionId : Common.InstitutionId;
    name : Text;
    order : Nat;
  };
};
