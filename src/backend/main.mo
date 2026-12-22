import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Stripe "mo:caffeineai-stripe/stripe";
import MixinStripe "mo:caffeineai-stripe/MixinStripe";
import OQL "mo:caffeineai-oql";
import Expose "mo:caffeineai-oql/Expose";
import Entity "mo:caffeineai-oql/Entity";
import Common "types/common";
import ProfileTypes "types/profile";
import CaseTypes "types/cases";
import RecordTypes "types/records";
import CasesLib "lib/cases";
import RecordsLib "lib/records";
import ProfileApi "mixins/profile-api";
import CasesApi "mixins/cases-api";
import RecordsApi "mixins/records-api";
import ApiDocMixin "mixins/api-doc";

actor {
  let accessControlState : AccessControl.AccessControlState;

  let profiles : Map.Map<Principal, ProfileTypes.ResidentProfile>;
  let institutions : Map.Map<Principal, Map.Map<Common.InstitutionId, ProfileTypes.InstitutionProfile>>;
  let activeInstitution : Map.Map<Principal, Common.InstitutionId>;
  let proState : ProfileTypes.ProState;
  let cases : Map.Map<Principal, Map.Map<Common.CaseId, CaseTypes.CaseRecord>>;
  let columns : Map.Map<Principal, Map.Map<Common.ColumnId, CaseTypes.CustomColumn>>;
  let procedureGroups : Map.Map<Principal, Map.Map<Common.ProcedureGroupId, CaseTypes.ProcedureGroup>>;
  let attachments : Map.Map<Principal, Map.Map<Common.AttachmentId, RecordTypes.TrainingAttachment>>;
  let activities : Map.Map<Principal, Map.Map<Common.ActivityId, RecordTypes.AcademicActivity>>;
  let caseState : CasesLib.CaseState;
  let recordState : RecordsLib.RecordState;
  let institutionState : ProfileTypes.InstitutionState;
  let checkoutState : ProfileTypes.CheckoutState;
  let stripeState : Stripe.StripeState;

  transient let anyP = Principal.fromText("aaaaa-aa");

  // Flatten nested per-owner maps into (owner, record) rows for OQL.
  func flattenCases() : Iter.Iter<(Principal, CaseTypes.CaseRecord)> {
    cases.entries().flatMap(
      func((owner, inner)) = inner.values().map(func(rec) = (owner, rec))
    );
  };

  func flattenColumns() : Iter.Iter<(Principal, CaseTypes.CustomColumn)> {
    columns.entries().flatMap(
      func((owner, inner)) = inner.values().map(func(rec) = (owner, rec))
    );
  };

  func flattenProcedureGroups() : Iter.Iter<(Principal, CaseTypes.ProcedureGroup)> {
    procedureGroups.entries().flatMap(
      func((owner, inner)) = inner.values().map(func(rec) = (owner, rec))
    );
  };

  func flattenAttachments() : Iter.Iter<(Principal, RecordTypes.TrainingAttachment)> {
    attachments.entries().flatMap(
      func((owner, inner)) = inner.values().map(func(rec) = (owner, rec))
    );
  };

  func flattenActivities() : Iter.Iter<(Principal, RecordTypes.AcademicActivity)> {
    activities.entries().flatMap(
      func((owner, inner)) = inner.values().map(func(rec) = (owner, rec))
    );
  };

  func flattenInstitutions() : Iter.Iter<(Principal, ProfileTypes.InstitutionProfile)> {
    institutions.entries().flatMap(
      func((owner, inner)) = inner.values().map(func(rec) = (owner, rec))
    );
  };

  include MixinAuthorization(accessControlState, null);
  include MixinStripe(accessControlState, stripeState);
  include Expose({
    entities = [
      OQL.Entity.manual<(Principal, ProfileTypes.ResidentProfile)>("profile", func () = profiles.entries(), "ResidentProfile", "owner")
        .sample((anyP, {
          owner = anyP;
          universityName = "";
          bilingualHeader = false;
          primaryHospital = "";
          residentName = "";
          residentIdNo = "";
          academicYear = "";
          pgyLevel = "";
          rotations = [];
          updatedAt = 0;
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("universityName", func((_, p)) = p.universityName)
        .payload("bilingualHeader", func((_, p)) = p.bilingualHeader)
        .payload("primaryHospital", func((_, p)) = p.primaryHospital)
        .payload("residentName", func((_, p)) = p.residentName)
        .payload("residentIdNo", func((_, p)) = p.residentIdNo)
        .payload("academicYear", func((_, p)) = p.academicYear)
        .payload("pgyLevel", func((_, p)) = p.pgyLevel)
        .payload("rotationCount", func((_, p)) = p.rotations.size())
        .payload("updatedAt", func((_, p)) = p.updatedAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      OQL.Entity.manual<(Principal, CaseTypes.CaseRecord)>("case", flattenCases, "CaseRecord", "id")
        .sample((anyP, {
          owner = anyP;
          institutionId = 0;
          id = 0;
          seqNo = 0;
          date = "";
          mrn = "";
          age = "";
          sex = #M;
          diagnosis = "";
          procedure = "";
          procedureGroup = "";
          involvement = 1;
          emergency = false;
          outcome = "";
          signature = "";
          pearls = "";
          rotationId = 0;
          monthKey = "";
          customValues = [];
          createdAt = 0;
          updatedAt = 0;
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, c)) = c.id)
        .payload("seqNo", func((_, c)) = c.seqNo)
        .payload("date", func((_, c)) = c.date)
        .payload("mrn", func((_, c)) = c.mrn)
        .payload("age", func((_, c)) = c.age)
        .payload("sex", func((_, c)) = switch (c.sex) { case (#M) "M"; case (#F) "F" })
        .payload("diagnosis", func((_, c)) = c.diagnosis)
        .payload("procedure", func((_, c)) = c.procedure)
        .payload("procedureGroup", func((_, c)) = c.procedureGroup)
        .payload("involvement", func((_, c)) = c.involvement)
        .payload("emergency", func((_, c)) = c.emergency)
        .payload("outcome", func((_, c)) = c.outcome)
        .payload("signature", func((_, c)) = c.signature)
        .payload("pearls", func((_, c)) = c.pearls)
        .payload("rotationId", func((_, c)) = c.rotationId)
        .payload("monthKey", func((_, c)) = c.monthKey)
        .payload("createdAt", func((_, c)) = c.createdAt)
        .payload("updatedAt", func((_, c)) = c.updatedAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      OQL.Entity.manual<(Principal, CaseTypes.CustomColumn)>("customColumn", flattenColumns, "CustomColumn", "id")
        .sample((anyP, { owner = anyP; institutionId = 0; id = 0; header = ""; order = 0; visible = true }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, c)) = c.id)
        .payload("header", func((_, c)) = c.header)
        .payload("order", func((_, c)) = c.order)
        .payload("visible", func((_, c)) = c.visible)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      OQL.Entity.manual<(Principal, CaseTypes.ProcedureGroup)>("procedureGroup", flattenProcedureGroups, "ProcedureGroup", "id")
        .sample((anyP, { owner = anyP; institutionId = 0; id = 0; name = ""; order = 0 }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, g)) = g.id)
        .payload("name", func((_, g)) = g.name)
        .payload("order", func((_, g)) = g.order)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      OQL.Entity.manual<(Principal, RecordTypes.TrainingAttachment)>("trainingAttachment", flattenAttachments, "TrainingAttachment", "id")
        .sample((anyP, {
          owner = anyP;
          institutionId = 0;
          id = 0;
          startMonth = "";
          finishMonth = "";
          hospital = "";
          speciality = "";
          consultantName = "";
          consultantSignature = "";
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, a)) = a.id)
        .payload("startMonth", func((_, a)) = a.startMonth)
        .payload("finishMonth", func((_, a)) = a.finishMonth)
        .payload("hospital", func((_, a)) = a.hospital)
        .payload("speciality", func((_, a)) = a.speciality)
        .payload("consultantName", func((_, a)) = a.consultantName)
        .payload("consultantSignature", func((_, a)) = a.consultantSignature)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      OQL.Entity.manual<(Principal, RecordTypes.AcademicActivity)>("academicActivity", flattenActivities, "AcademicActivity", "id")
        .sample((anyP, { owner = anyP; institutionId = 0; id = 0; course = ""; date = ""; place = ""; courseDirector = "" }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, a)) = a.id)
        .payload("course", func((_, a)) = a.course)
        .payload("date", func((_, a)) = a.date)
        .payload("place", func((_, a)) = a.place)
        .payload("courseDirector", func((_, a)) = a.courseDirector)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
      OQL.Entity.manual<(Principal, ProfileTypes.InstitutionProfile)>("institutionProfile", flattenInstitutions, "InstitutionProfile", "id")
        .sample((anyP, {
          id = 0;
          country = "";
          universityName = "";
          primaryHospital = "";
          secondaryHeader = "";
          residentName = "";
          residentIdNo = "";
          specialty = "";
          pgyLevel = "";
          academicYear = "";
          dateFormat = #DMY;
          pageSize = #A4;
          roleLegend = "";
          rotations = [];
          updatedAt = 0;
        }))
        .payload("owner", func((owner, _)) = owner)
        .payload("id", func((_, p)) = p.id)
        .payload("country", func((_, p)) = p.country)
        .payload("universityName", func((_, p)) = p.universityName)
        .payload("primaryHospital", func((_, p)) = p.primaryHospital)
        .payload("secondaryHeader", func((_, p)) = p.secondaryHeader)
        .payload("residentName", func((_, p)) = p.residentName)
        .payload("residentIdNo", func((_, p)) = p.residentIdNo)
        .payload("specialty", func((_, p)) = p.specialty)
        .payload("pgyLevel", func((_, p)) = p.pgyLevel)
        .payload("academicYear", func((_, p)) = p.academicYear)
        .payload("dateFormat", func((_, p)) = switch (p.dateFormat) { case (#DMY) "DMY"; case (#MDY) "MDY" })
        .payload("pageSize", func((_, p)) = switch (p.pageSize) { case (#A4) "A4"; case (#Letter) "Letter" })
        .payload("roleLegend", func((_, p)) = p.roleLegend)
        .payload("rotationCount", func((_, p)) = p.rotations.size())
        .payload("updatedAt", func((_, p)) = p.updatedAt)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
    ];
  });
  include ProfileApi(accessControlState, profiles, institutions, activeInstitution, proState, institutionState, checkoutState, stripeState, transform);
  include CasesApi(accessControlState, cases, columns, procedureGroups, caseState, activeInstitution);
  include RecordsApi(accessControlState, attachments, activities, recordState, activeInstitution);
  include ApiDocMixin();
};
