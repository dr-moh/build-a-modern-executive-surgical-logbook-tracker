import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AcademicActivity {
    id: ActivityId;
    owner: Principal;
    date: string;
    institutionId: InstitutionId;
    place: string;
    course: string;
    courseDirector: string;
}
export interface AcademicActivityInput {
    date: string;
    institutionId: InstitutionId;
    place: string;
    course: string;
    courseDirector: string;
}
export type ActivityId = bigint;
export type AttachmentId = bigint;
export type CaseId = bigint;
export interface CaseInput {
    age: string;
    mrn: string;
    sex: Sex;
    procedureGroup: string;
    signature: string;
    emergency: boolean;
    pearls: string;
    date: string;
    customValues: Array<[ColumnId, string]>;
    diagnosis: string;
    monthKey: string;
    seqNo: bigint;
    involvement: bigint;
    procedure: string;
    outcome: string;
    rotationId: bigint;
}
export interface CaseRecord {
    id: CaseId;
    age: string;
    mrn: string;
    sex: Sex;
    procedureGroup: string;
    signature: string;
    emergency: boolean;
    pearls: string;
    owner: Principal;
    date: string;
    createdAt: Timestamp;
    customValues: Array<[ColumnId, string]>;
    diagnosis: string;
    monthKey: string;
    institutionId: InstitutionId;
    seqNo: bigint;
    updatedAt: Timestamp;
    involvement: bigint;
    procedure: string;
    outcome: string;
    rotationId: bigint;
}
export interface Cell {
    value: Value;
    name: string;
}
export type ColumnId = bigint;
export interface CustomColumn {
    id: ColumnId;
    order: bigint;
    owner: Principal;
    institutionId: InstitutionId;
    visible: boolean;
    header: string;
}
export interface CustomColumnInput {
    order: bigint;
    institutionId: InstitutionId;
    visible: boolean;
    header: string;
}
export type Error_ = {
    __kind__: "FrontendOriginsNotConfigured";
    FrontendOriginsNotConfigured: null;
} | {
    __kind__: "MixedSsoSources";
    MixedSsoSources: {
        otherKeys: Array<string>;
        ssoKeys: Array<string>;
    };
} | {
    __kind__: "Stale";
    Stale: {
        ageNs: bigint;
    };
} | {
    __kind__: "MalformedCandid";
    MalformedCandid: null;
} | {
    __kind__: "AmbiguousAttribute";
    AmbiguousAttribute: {
        field: string;
        sources: Array<string>;
    };
} | {
    __kind__: "NoAttributes";
    NoAttributes: null;
} | {
    __kind__: "UnknownNonce";
    UnknownNonce: null;
} | {
    __kind__: "UntrustedSsoSource";
    UntrustedSsoSource: {
        domain: string;
    };
} | {
    __kind__: "MissingField";
    MissingField: string;
} | {
    __kind__: "FrontendOriginMismatch";
    FrontendOriginMismatch: {
        got: string;
        expected: Array<string>;
    };
};
export interface HttpHeader {
    value: string;
    name: string;
}
export interface HttpRequestResult {
    status: bigint;
    body: Uint8Array;
    headers: Array<HttpHeader>;
}
export type InstitutionError = {
    __kind__: "proRequired";
    proRequired: null;
} | {
    __kind__: "invalidInput";
    invalidInput: string;
} | {
    __kind__: "notFound";
    notFound: InstitutionId;
};
export type InstitutionId = bigint;
export interface InstitutionProfile {
    id: InstitutionId;
    country: string;
    universityName: string;
    pgyLevel: string;
    pageSize: PageSize;
    rotations: Array<RotationHospital>;
    roleLegend: string;
    specialty: string;
    academicYear: string;
    primaryHospital: string;
    updatedAt: Timestamp;
    dateFormat: DateFormat;
    residentIdNo: string;
    residentName: string;
    secondaryHeader: string;
}
export interface InstitutionProfileInput {
    country: string;
    universityName: string;
    pgyLevel: string;
    pageSize: PageSize;
    rotations: Array<RotationHospital>;
    roleLegend: string;
    specialty: string;
    academicYear: string;
    primaryHospital: string;
    dateFormat: DateFormat;
    residentIdNo: string;
    residentName: string;
    secondaryHeader: string;
}
export interface ProcedureGroup {
    id: ProcedureGroupId;
    order: bigint;
    owner: Principal;
    name: string;
    institutionId: InstitutionId;
}
export type ProcedureGroupId = bigint;
export interface ProcedureGroupInput {
    order: bigint;
    name: string;
    institutionId: InstitutionId;
}
export interface ResidentProfile {
    universityName: string;
    pgyLevel: string;
    owner: Principal;
    rotations: Array<RotationHospital>;
    academicYear: string;
    primaryHospital: string;
    updatedAt: Timestamp;
    residentIdNo: string;
    residentName: string;
    bilingualHeader: boolean;
}
export interface Result {
    hasMore: boolean;
    rows: Array<Array<Cell>>;
}
export type Result__1 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: Error_;
};
export interface RotationHospital {
    id: bigint;
    name: string;
    speciality: string;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export type Timestamp = bigint;
export interface TrainingAttachment {
    id: AttachmentId;
    hospital: string;
    startMonth: string;
    consultantName: string;
    finishMonth: string;
    owner: Principal;
    speciality: string;
    institutionId: InstitutionId;
    consultantSignature: string;
}
export interface TrainingAttachmentInput {
    hospital: string;
    startMonth: string;
    consultantName: string;
    finishMonth: string;
    speciality: string;
    institutionId: InstitutionId;
    consultantSignature: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: HttpRequestResult;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<HttpHeader>;
}
export type Value = {
    __kind__: "int";
    int: bigint;
} | {
    __kind__: "nat";
    nat: bigint;
} | {
    __kind__: "float";
    float: number;
} | {
    __kind__: "bool";
    bool: boolean;
} | {
    __kind__: "null";
    null: null;
} | {
    __kind__: "text";
    text: string;
};
export enum DateFormat {
    DMY = "DMY",
    MDY = "MDY"
}
export enum PageSize {
    A4 = "A4",
    Letter = "Letter"
}
export enum Sex {
    F = "F",
    M = "M"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAcademicActivity(input: AcademicActivityInput): Promise<AcademicActivity>;
    addCase(input: CaseInput): Promise<CaseRecord>;
    addCasesBatch(rotationId: bigint, inputs: Array<CaseInput>): Promise<Array<CaseRecord>>;
    addCustomColumn(input: CustomColumnInput): Promise<CustomColumn>;
    addProcedureGroup(input: ProcedureGroupInput): Promise<ProcedureGroup>;
    addTrainingAttachment(input: TrainingAttachmentInput): Promise<TrainingAttachment>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    confirmProCheckout(sessionId: string): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createInstitutionProfile(input: InstitutionProfileInput): Promise<{
        __kind__: "ok";
        ok: InstitutionProfile;
    } | {
        __kind__: "err";
        err: InstitutionError;
    }>;
    createProCheckoutSession(successUrl: string, cancelUrl: string): Promise<string>;
    deleteAcademicActivity(id: ActivityId): Promise<boolean>;
    deleteCase(id: CaseId): Promise<boolean>;
    deleteCustomColumn(id: ColumnId): Promise<boolean>;
    deleteProcedureGroup(id: ProcedureGroupId): Promise<boolean>;
    deleteTrainingAttachment(id: AttachmentId): Promise<boolean>;
    execute(qJson: string): Promise<Result>;
    getActiveInstitutionProfile(): Promise<InstitutionProfile | null>;
    getApiDoc(): Promise<string>;
    getCallerProfile(): Promise<ResidentProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    isCallerAdmin(): Promise<boolean>;
    isCallerPro(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listAcademicActivities(): Promise<Array<AcademicActivity>>;
    listCases(): Promise<Array<CaseRecord>>;
    listCustomColumns(): Promise<Array<CustomColumn>>;
    listInstitutionProfiles(): Promise<Array<InstitutionProfile>>;
    listProcedureGroups(): Promise<Array<ProcedureGroup>>;
    listTrainingAttachments(): Promise<Array<TrainingAttachment>>;
    markCallerPro(): Promise<void>;
    saveCallerProfile(profile: ResidentProfile): Promise<void>;
    schema(): Promise<string>;
    setActiveInstitutionProfile(id: InstitutionId): Promise<{
        __kind__: "ok";
        ok: InstitutionProfile;
    } | {
        __kind__: "err";
        err: InstitutionError;
    }>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateAcademicActivity(id: ActivityId, input: AcademicActivityInput): Promise<AcademicActivity | null>;
    updateCase(id: CaseId, input: CaseInput): Promise<CaseRecord | null>;
    updateCustomColumn(id: ColumnId, input: CustomColumnInput): Promise<CustomColumn | null>;
    updateInstitutionProfile(id: InstitutionId, input: InstitutionProfileInput): Promise<{
        __kind__: "ok";
        ok: InstitutionProfile;
    } | {
        __kind__: "err";
        err: InstitutionError;
    }>;
    updateTrainingAttachment(id: AttachmentId, input: TrainingAttachmentInput): Promise<TrainingAttachment | null>;
}
