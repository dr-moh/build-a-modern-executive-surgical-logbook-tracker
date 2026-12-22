mixin () {
  public query func getApiDoc() : async Text {
    let doc = "# Surgical Insights Hub — Backend API\n\n" #
      "Private, per-resident surgical procedure logbook. Every record is scoped to the signed-in caller; one resident can never read or write another resident's data.\n\n" #
      "## Authentication\n\n" #
      "All methods require a signed (non-anonymous) Internet Identity caller. Anonymous callers are rejected with the trap `User is not registered`.\n\n" #
      "The frontend pins an Internet Identity derivation origin published at `/.well-known/ii-derivation-origin`. An agent holding the user's Internet Identity authorization derives the correct per-app principal against that origin (for example `icp identity link web <name> --app <host>`). Such a delegation acts with the user's full authority in this app until it expires.\n\n" #
      "## Registration prerequisite\n\n" #
      "Before any guarded call, a caller must register by calling `_initialize_access_control` once as a signed-in caller. The first caller becomes `admin`; every later caller becomes `user`. An unregistered or anonymous caller receives the trap `User is not registered` on every guarded endpoint, including queries. Registration happens only when a caller signs in through the app's own frontend, so a principal that never did so is unregistered even if it belongs to the app owner, and a principal derived against a different origin is a different principal.\n\n" #
      "## Profile\n\n" #
      "- `getCallerProfile() : query -> ?ResidentProfile` — the caller's profile, or null before onboarding.\n" #
      "- `saveCallerProfile(profile : ResidentProfile) : ()` — upsert the caller's profile. The `owner` field is overwritten with the caller; `updatedAt` is set server-side to the current time in nanoseconds. Safe to retry (idempotent upsert).\n\n" #
      "## Institution profiles\n\n" #
      "Each trainee holds one or more institution profiles. Every case, custom column, procedure group, training attachment and academic activity carries an `institutionId`; the list endpoints return only the records of the caller's active institution, so switching the active profile switches the whole workspace.\n\n" #
      "- `listInstitutionProfiles() : query -> [InstitutionProfile]` — the caller's institution profiles.\n" #
      "- `getActiveInstitutionProfile() : query -> ?InstitutionProfile` — the caller's active institution profile, or null when none exists yet.\n" #
      "- `createInstitutionProfile(input : InstitutionProfileInput) : { #ok : InstitutionProfile; #err : InstitutionError }` — create a profile. A caller without Pro may hold exactly one profile; creating a second returns `#err(#proRequired)`. The first profile created becomes active. Not idempotent: each call creates a new profile.\n" #
      "- `updateInstitutionProfile(id, input) : { #ok : InstitutionProfile; #err : InstitutionError }` — replace a profile's editable fields; `#err(#notFound(id))` when the id is not the caller's.\n" #
      "- `setActiveInstitutionProfile(id) : { #ok : InstitutionProfile; #err : InstitutionError }` — switch the caller's active institution; `#err(#notFound(id))` when the id is not the caller's.\n" #
      "- `isCallerPro() : query -> Bool` — whether the caller's Pro entitlement is active.\n" #
      "- `markCallerPro() : ()` — mark the caller as Pro once a subscription is confirmed. Idempotent.\n\n" #
      "## Pro subscription (Stripe)\n\n" #
      "Additional institution profiles beyond the first require a Pro subscription paid through Stripe checkout.\n\n" #
      "- `isStripeConfigured() : query -> Bool` — whether an admin has configured the Stripe secret key. Checkout endpoints trap with `Stripe needs to be first configured` until it is.\n" #
      "- `setStripeConfiguration(config : { secretKey : Text; allowedCountries : [Text] }) : ()` — admin only; stores the Stripe secret key. Non-admins trap with `Unauthorized: Only admins can perform this action`.\n" #
      "- `createProCheckoutSession(successUrl : Text, cancelUrl : Text) : Text` — start a Pro checkout for the caller. Returns the raw Stripe checkout session JSON; parse it and redirect the browser to its `url`. The session id is remembered so the confirmation step can grant Pro to this caller. Not idempotent: each call creates a new Stripe session.\n" #
      "- `confirmProCheckout(sessionId : Text) : { #ok : Bool; #err : Text }` — after the user returns from Stripe, confirm the session. Grants Pro to the caller who started it when Stripe reports `payment_status` of `paid`; returns `#ok(true)`. Returns `#err` for an unknown session, a session started by another caller, an unconfigured Stripe, or an unpaid session. Idempotent: re-confirming a paid session keeps Pro enabled.\n" #
      "- `getStripeSessionStatus(sessionId : Text) : StripeSessionStatus` — raw Stripe session status (`#completed`/`#failed`); does not grant Pro.\n\n" #
      "`InstitutionProfile` fields: `id` (nat), `country`, `universityName`, `primaryHospital`, `secondaryHeader`, `residentName`, `residentIdNo`, `specialty`, `pgyLevel`, `academicYear`, `dateFormat` (`#DMY`/`#MDY`), `pageSize` (`#A4`/`#Letter`), `roleLegend`, `rotations` (array of `{ id; name; speciality }`), `updatedAt` (int nanoseconds). `InstitutionProfileInput` is the same without `id`/`updatedAt`.\n\n" #
      "## Cases\n\n" #
      "- `listCases() : query -> [CaseRecord]` — the caller's cases for the active institution.\n" #
      "- `addCase(input : CaseInput) : CaseRecord` — create a case; returns the stored record with its server-assigned `id`. Not idempotent: each call creates a new case.\n" #
      "- `updateCase(id, input) : ?CaseRecord` — replace a case's editable fields; null when the id does not belong to the caller. `createdAt` is preserved, `updatedAt` refreshed.\n" #
      "- `deleteCase(id) : Bool` — true when a case was removed, false when absent.\n\n" #
      "`CaseRecord` fields: `owner` (principal), `institutionId` (nat), `id` (nat), `seqNo` (nat), `date` (text, DD/MM/YYYY), `mrn` (text), `age` (text, e.g. `35`, `10mo`, `40d`), `sex` (`#M`/`#F`), `diagnosis`, `procedure`, `procedureGroup`, `involvement` (nat 1-4), `emergency` (bool), `outcome`, `signature`, `pearls`, `rotationId` (nat), `monthKey` (text), `customValues` (array of `(columnId, text)`), `createdAt`/`updatedAt` (int nanoseconds).\n\n" #
      "## Custom columns\n\n" #
      "- `listCustomColumns() : query -> [CustomColumn]` — the caller's columns for the active institution.\n" #
      "- `addCustomColumn(input) : CustomColumn`\n" #
      "- `updateCustomColumn(id, input) : ?CustomColumn` — rename/reorder/hide; stored case `customValues` are keyed by column id, so renaming or hiding never loses values.\n" #
      "- `deleteCustomColumn(id) : Bool` — removes the definition only; case values remain stored under the old id.\n\n" #
      "## Procedure groups\n\n" #
      "Residents may log a case against a standardized procedure group or a free-text custom procedure. Custom groups persist per resident and appear on the Operation Consolidation Sheet.\n\n" #
      "- `listProcedureGroups() : query -> [ProcedureGroup]` — the caller's groups for the active institution in creation order.\n" #
      "- `addProcedureGroup(input : ProcedureGroupInput) : ProcedureGroup` — create a group; returns the stored record with its server-assigned `id`. Not idempotent: each call creates a new group.\n" #
      "- `deleteProcedureGroup(id) : Bool` — true when a group was removed, false when absent. Cases already logged under the group keep their `procedureGroup` text.\n\n" #
      "`ProcedureGroup` fields: `owner` (principal), `institutionId` (nat), `id` (nat), `name` (text), `order` (nat).\n\n" #
      "## Bulk import\n\n" #
      "- `addCasesBatch(rotationId : Nat, inputs : [CaseInput]) : [CaseRecord]` — save many cases for the caller under one rotation in a single call. Each input is stored exactly like `addCase` (server-assigned sequential `id`, `createdAt`/`updatedAt` set to the call time), except `rotationId` is taken from the argument and overrides any value in the input. Returns the created records in input order. Not idempotent: retrying creates a second batch of duplicates.\n\n" #
      "## Training attachments & academic activities\n\n" #
      "- `listTrainingAttachments() : query -> [TrainingAttachment]` — for the active institution.\n" #
      "- `addTrainingAttachment(input) : TrainingAttachment`\n" #
      "- `updateTrainingAttachment(id, input) : ?TrainingAttachment`\n" #
      "- `deleteTrainingAttachment(id) : Bool`\n" #
      "- `listAcademicActivities() : query -> [AcademicActivity]` — for the active institution.\n" #
      "- `addAcademicActivity(input) : AcademicActivity`\n" #
      "- `updateAcademicActivity(id, input) : ?AcademicActivity`\n" #
      "- `deleteAcademicActivity(id) : Bool`\n\n" #
      "## Units and encoding\n\n" #
      "Timestamps are signed 64-bit nanoseconds since the Unix epoch. Identifiers are nat. Optional values use Candid `opt`/`null`. `sex` is the variant `#M`/`#F`.\n\n" #
      "## Errors and gotchas\n\n" #
      "- Guarded calls trap with `User is not registered` for unregistered/anonymous callers.\n" #
      "- `update*` returns null (not an error) when the id is not owned by the caller.\n" #
      "- Institution profile create/update/switch return `#err(#proRequired)` or `#err(#notFound(id))` instead of trapping.\n" #
      "- Pro checkout traps with `Stripe needs to be first configured` until an admin sets the Stripe key; `confirmProCheckout` returns `#err` instead of trapping on a bad session.\n" #
      "- `add*` and `addCasesBatch` calls are not idempotent; retrying a timed-out add may create a duplicate.\n" #
      "- OQL `schema()`/`execute()` expose the same data scoped per caller.\n";
    doc;
  };
};
