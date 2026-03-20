import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PlacementPredictionResult {
    strengths: Array<string>;
    improvementTips: Array<string>;
    profile: StudentProfile;
}
export interface StudentProfile {
    id: Principal;
    branch: string;
    technicalTestScore: number;
    cgpa: number;
    fullName: string;
    graduationYear: bigint;
    email: string;
    communicationSkills: bigint;
    programmingSkills: bigint;
    softSkills: bigint;
    internships: bigint;
    aptitudeTestScore: number;
    placementScore: number;
}
export interface CompanyProfile {
    id: Principal;
    minCGPARequirement: number;
    description: string;
    companyName: string;
    minAptitudeRequirement: number;
    industry: string;
}
export interface UserProfile {
    name: string;
    role: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addUpdateCompanyProfile(profile: CompanyProfile): Promise<void>;
    addUpdateStudentProfile(profile: StudentProfile): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimAdminIfNone(): Promise<boolean>;
    getAllCompanies(): Promise<Array<CompanyProfile>>;
    getAllStudentsForCompanies(): Promise<Array<StudentProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPlacementPredictionResult(studentId: Principal): Promise<PlacementPredictionResult>;
    getShortlistedStudentsForCompany(): Promise<Array<StudentProfile>>;
    getTopRankedStudents(limit: bigint): Promise<Array<StudentProfile>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seedDemoData(): Promise<void>;
    shortlistStudent(studentId: Principal): Promise<void>;
    unshortlistStudent(studentId: Principal): Promise<void>;
}
