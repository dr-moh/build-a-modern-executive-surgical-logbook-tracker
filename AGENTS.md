# Project Guidance

## User Preferences

- Dark-first surgical command-center aesthetic matching surgicalinsighthub.app, with a dark/light toggle defaulting to dark.
- Printed logbook pages strictly crisp black-on-white.
- Crest logo on landing page, nav bar and login screen; nav crest links to Main Hub · surgicalinsighthub.app.
- Tabular numerals for all dates, MRNs and case counts.
- Dark-first surgical command-center aesthetic with a dark/light toggle defaulting to dark.
- Bespoke, senior product-designer craft inspired by Linear, Stripe and Raycast — no generic AI-template patterns.
- Compact information-dense clinical command bar instead of welcome banners or filler subtitles.
- Accent colors limited to antique gold for primary actions, muted emerald for stable states and deep crimson for emergency badges.
- Bespoke senior product-designer craft inspired by Linear, Stripe and Raycast, with no generic AI-template patterns.
- No welcome banners and no hardcoded university defaults; neutral placeholders with institutional presets.

## Accepted Requirements

- Internet Identity authentication with private, isolated per-resident logbooks
- AAU 10-column case schema with involvement and emergency badges, outcomes and pearls drawer
- Live customize-columns builder (add, rename, reorder, hide) without losing records
- Auto-computed consolidation sheets per rotation and full academic year
- Editable training attachments and academic activities tables
- Dashboard KPI cards and Recharts hospital/involvement visualizations
- Dark/light workspace toggle defaulting to dark
- Live A4 preview with crest watermark hidden on print
- Responsive polish on desktop, tablet and mobile
- Flexible procedure entry allowing standard Procedure Groups or free-text custom procedures
- Resident-created custom Procedure Groups that persist and appear on the Operation Consolidation Sheet
- Bulk Import / Paste modal in the Case Logbook with target hospital/rotation selection
- Smart parser for tab, pipe and multi-line pasted rows with serial stripping, DD/MM/YYYY dates, IV't and E flag separation, and auto-assigned Procedure Groups
- Editable Import Preview Table with per-row group dropdown, cell fixes, row deletion and Import All [X] Cases
- Clinical command bar replacing the welcome banner with active institution, academic period and quick actions
- Monospace tabular numerals and uppercase micro-labels across data surfaces
- Obsidian/alabaster hairline surface system with gold, emerald and crimson accents only
- 12-column Bento dashboard with full chart labels and glassmorphism tooltips
- Bespoke surgical empty and loading states
- Faded crest watermark on landing and workspace, hidden on print
- Removal of all hardcoded AAU defaults in favour of global multi-university setup
- Institutional presets: Blank/Custom, AAU/TASH, ACGME/US, UK/Commonwealth
- Customizable involvement role coding and role legend on prints
- Active profile drives printed cover, consolidation and case-log headers with date format and page size
- My Institutions & Profiles section with profile cards, Active indicator and Switch Active Profile
- One free institution profile with unlimited logging, consolidation, bulk import and printing
- Stripe Pro gating for additional institution profiles via Upgrade modal

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `pnpm build`

## Learnings

- Involvement labels are duplicated in src/frontend/src/components/logbook/constants.ts and src/frontend/src/components/dashboard/dashboard-data.ts; keep both in sync with 1 Surgeon, 2 1st Assistant, 3 2nd Assistant, 4 Observer.
- The crest PNG at src/frontend/public/assets/brand-crest-logo.png has an opaque dark background; render it inside a ringed badge rather than floating it.
- TanStack Router: nest all workspace routes under one pathless _app route whose component renders Layout plus Outlet, and gate the whole tree behind Internet Identity sign-in.
- The first-login onboarding dialog requires a resident name before it will submit; e2e flows must type a name before pressing Enter my logbook.
- Print pages render as white A4 sheets on screen and rely on src/frontend/src/print.css for page breaks; reuse buildConsolidationSheet from components/consolidation so print and on-screen tallies match.
- CaseRecord.customValues is Array<[ColumnId, string]>; map to and from a Record keyed by id.toString() for form drafts.
- Motoko: 'label' is a reserved keyword, so custom column display names use the field 'header'.
- Nested Map<Principal, Map<Id, Record>> needs OQL.Entity.manual over .entries() flattening the outer key as owner.
- CSS zoom on a fixed-width A4 preview reflows layout (unlike transform) so sheets scale to fit mobile without clipping; print ignores it.
- A screen-only crest watermark via .print-page::before with display:none in @media print keeps the sheet clean on paper.
- Print scope filtering lives in the PrintPage groups memo; PrintDocument only renders the already-filtered groups, so scope logic stays in one place.
- Custom procedure groups are stored per principal in a procedureGroups Map<Principal, Map<ProcedureGroupId, ProcedureGroup>> and exposed via listProcedureGroups/addProcedureGroup/deleteProcedureGroup; CaseState must carry nextProcedureGroupId to match the migration's NewCaseState.
- addCasesBatch(rotationId, inputs) saves a whole pasted batch in one call and overrides each input's rotationId; the frontend computes the starting seqNo per selected rotation from existing cases.
- The bulk import parser lives in src/frontend/src/components/logbook/import-parser.ts; a full AAU pasted row is serial plus 8 data columns, so serial stripping must test for at least 9 cells, not more than 8.
- BulkImportDialog.tsx handles rotation selection, parsing, the editable preview table, flagged rows and batch import; it calls actor.addCasesBatch directly because no useAddCasesBatch hook exists.
- CaseFormDialog merges PROCEDURE_GROUPS with the resident's custom groups and dedupes by trimmed lowercase name before calling addProcedureGroup.
- Institution-scoped queries share INSTITUTION_SCOPED_KEYS; setActiveInstitutionProfile invalidates them so switching profiles refreshes every page.
- Backend list* methods filter by activeInstitutionOf(caller) and add* stamp the active institutionId, giving per-profile data isolation.
- PrintPage builds a ResidentProfile shim from the active InstitutionProfile; print helpers read dateFormat, pageSize and roleLegend off it.
- ProfileField no longer sets native required; pass an error prop for inline validation so onboarding never shows the browser validation bubble.
- OnboardingModal uses form noValidate and validates only universityName, so a preset or a single university name completes first-login setup.
- createProCheckoutSession returns raw Stripe JSON; parse it and redirect via window.location.href, never router navigation.
- confirmProCheckout grants Pro only when Stripe reports payment_status paid; invalidate isPro and institutionProfiles on success.
- MixinStripe declares transform; a second mixin needing it must take transform : OutCall.Transform as a parameter, wired from main.mo.
- The platform Stripe package supports one-time payment mode only; recurring subscription mode is unavailable.
