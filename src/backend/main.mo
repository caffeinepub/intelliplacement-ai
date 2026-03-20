import Map "mo:core/Map";
import Order "mo:core/Order";
import Float "mo:core/Float";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type CompanyProfile = {
    id : Principal;
    companyName : Text;
    industry : Text;
    description : Text;
    minCGPARequirement : Float;
    minAptitudeRequirement : Float;
  };

  module CompanyProfile {
    public func compare(p1 : CompanyProfile, p2 : CompanyProfile) : Order.Order {
      Text.compare(p1.companyName, p2.companyName);
    };
  };

  type StudentProfile = {
    id : Principal;
    fullName : Text;
    email : Text;
    cgpa : Float;
    aptitudeTestScore : Float;
    technicalTestScore : Float;
    communicationSkills : Nat; // 1-10
    programmingSkills : Nat; // 1-10
    internships : Nat;
    softSkills : Nat; // 1-10
    branch : Text;
    graduationYear : Nat;
    placementScore : Float;
  };

  module StudentProfile {
    public func compare(p1 : StudentProfile, p2 : StudentProfile) : Order.Order {
      Text.compare(p1.fullName, p2.fullName);
    };

    public func compareByScore(p1 : StudentProfile, p2 : StudentProfile) : Order.Order {
      Float.compare(p2.placementScore, p1.placementScore);
    };
  };

  // Application-specific user profile type required by frontend
  public type UserProfile = {
    role : Text; // "student" or "company"
    name : Text;
  };

  // --- Stable storage (persists across upgrades) ---
  var stableStudentProfiles : [(Principal, StudentProfile)] = [];
  var stableCompanyProfiles : [(Principal, CompanyProfile)] = [];
  var stableShortlists : [(Principal, [Principal])] = [];
  var stableUserProfiles : [(Principal, UserProfile)] = [];

  // In-memory maps (populated from stable storage on upgrade)
  let companyProfiles = Map.empty<Principal, CompanyProfile>();
  let studentProfiles = Map.empty<Principal, StudentProfile>();
  let shortlists = Map.empty<Principal, List.List<Principal>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Restore from stable storage on upgrade
  system func postupgrade() {
    for ((k, v) in stableStudentProfiles.vals()) {
      studentProfiles.add(k, v);
    };
    for ((k, v) in stableCompanyProfiles.vals()) {
      companyProfiles.add(k, v);
    };
    for ((k, v) in stableShortlists.vals()) {
      let list = List.empty<Principal>();
      for (p in v.vals()) { list.add(p) };
      shortlists.add(k, list);
    };
    for ((k, v) in stableUserProfiles.vals()) {
      userProfiles.add(k, v);
    };
  };

  // Save to stable storage before upgrade
  system func preupgrade() {
    stableStudentProfiles := studentProfiles.entries().toArray();
    stableCompanyProfiles := companyProfiles.entries().toArray();
    stableUserProfiles := userProfiles.entries().toArray();
    // Build stableShortlists using a loop to avoid named-parameter subtyping issues
    let buf = List.empty<(Principal, [Principal])>();
    for ((k, v) in shortlists.entries()) {
      buf.add((k, v.toArray()));
    };
    stableShortlists := buf.toArray();
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper function to check if caller is a company
  func isCompany(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) { profile.role == "company" };
    };
  };

  // Claim admin if no admin has been assigned yet -- first caller becomes the owner/admin
  public shared ({ caller }) func claimAdminIfNone() : async Bool {
    if (caller.isAnonymous()) {
      return false;
    };
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true; // already admin
    };
    // Only allow claiming if no admin has been assigned yet
    if (not accessControlState.adminAssigned) {
      accessControlState.userRoles.add(caller, #admin);
      accessControlState.adminAssigned := true;
      return true;
    };
    return false; // admin already exists, cannot claim
  };

  // Required by frontend: Get caller's user profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  // Required by frontend: Get another user's profile
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Required by frontend: Save caller's user profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Add or update company profile
  public shared ({ caller }) func addUpdateCompanyProfile(profile : CompanyProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only authenticated users can have a company profile");
    };

    // Ensure user profile exists and is set to company role
    switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Please set your user profile first with role 'company'");
      };
      case (?userProfile) {
        if (userProfile.role != "company") {
          Runtime.trap("Only users with company role can create company profiles");
        };
      };
    };

    companyProfiles.add(caller, profile);
  };

  // Add or update student profile
  public shared ({ caller }) func addUpdateStudentProfile(profile : StudentProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only authenticated users can have a student profile");
    };

    // Ensure user profile exists and is set to student role
    switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Please set your user profile first with role 'student'");
      };
      case (?userProfile) {
        if (userProfile.role != "student") {
          Runtime.trap("Only users with student role can create student profiles");
        };
      };
    };

    let score = calculatePlacementScore(profile);
    let updatedProfile = { profile with placementScore = score };
    studentProfiles.add(caller, updatedProfile);
  };

  // Calculate placement score
  func calculatePlacementScore(profile : StudentProfile) : Float {
    let weightedScore = (
      profile.cgpa * 2.0 +
      profile.aptitudeTestScore +
      profile.technicalTestScore * 2.0 +
      profile.communicationSkills.toFloat() * 5.0 +
      profile.programmingSkills.toFloat() * 10.0 +
      profile.internships.toFloat() * 5.0 +
      profile.softSkills.toFloat() * 5.0
    ) / 10.0;

    if (weightedScore > 100.0) { 100.0 } else { weightedScore };
  };

  // Get all company profiles - accessible to authenticated users
  public query ({ caller }) func getAllCompanies() : async [CompanyProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only authenticated users can view companies");
    };
    companyProfiles.values().toArray().sort();
  };

  // Get all student profiles (company view) - only for companies
  public query ({ caller }) func getAllStudentsForCompanies() : async [StudentProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only authenticated users can view student profiles");
    };

    if (not (isCompany(caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Only companies or admins can view all student profiles");
    };

    studentProfiles.values().toArray().sort();
  };

  // Get top ranked students by placement score - only for companies
  public query ({ caller }) func getTopRankedStudents(limit : Nat) : async [StudentProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Only authenticated users can view student rankings");
    };

    if (not (isCompany(caller) or AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Only companies or admins can view ranked student profiles");
    };

    let allStudents = studentProfiles.values().toArray().sort(StudentProfile.compareByScore);
    if (allStudents.size() <= limit) { allStudents } else {
      allStudents.sliceToArray(0, limit);
    };
  };

  // Shortlist a student for a company - only for companies
  public shared ({ caller }) func shortlistStudent(studentId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can shortlist students");
    };

    if (not isCompany(caller)) {
      Runtime.trap("Only companies can shortlist students");
    };

    if (not (studentProfiles.containsKey(studentId))) {
      Runtime.trap("Student does not exist");
    };

    let existingShortlist = switch (shortlists.get(caller)) {
      case (null) { List.empty<Principal>() };
      case (?list) { list };
    };

    if (existingShortlist.contains(studentId)) {
      Runtime.trap("Student already shortlisted");
    };

    existingShortlist.add(studentId);
    shortlists.add(caller, existingShortlist);
  };

  // Unshortlist a student - only for companies
  public shared ({ caller }) func unshortlistStudent(studentId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can unshortlist students");
    };

    if (not isCompany(caller)) {
      Runtime.trap("Only companies can unshortlist students");
    };

    let existingShortlist = switch (shortlists.get(caller)) {
      case (null) { Runtime.trap("Student was not shortlisted for this company") };
      case (?list) { list };
    };

    if (not existingShortlist.contains(studentId)) {
      Runtime.trap("Student was not shortlisted for this company");
    };

    let filteredShortlist = existingShortlist.filter(func(id) { id != studentId });
    shortlists.add(caller, filteredShortlist);
  };

  // Get all shortlisted students for a company
  public query ({ caller }) func getShortlistedStudentsForCompany() : async [StudentProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view shortlisted students");
    };

    if (not isCompany(caller)) {
      Runtime.trap("Only companies can view their shortlisted students");
    };

    let studentIds = switch (shortlists.get(caller)) {
      case (null) { List.empty<Principal>() };
      case (?list) { list };
    };

    let studentIdIter = studentIds.values();
    let studentProfilesIter = studentIdIter.map(
      func(id) {
        switch (studentProfiles.get(id)) {
          case (null) { Runtime.trap("Student profile does not exist for id " # id.toText()) };
          case (?profile) { profile };
        };
      }
    );
    studentProfilesIter.toArray();
  };

  public type PlacementPredictionResult = {
    profile : StudentProfile;
    strengths : [Text];
    improvementTips : [Text];
  };

  // Get placement prediction result for a student
  public query ({ caller }) func getPlacementPredictionResult(studentId : Principal) : async PlacementPredictionResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view prediction results");
    };

    let isOwnProfile = (caller == studentId);
    let callerIsCompany = isCompany(caller);
    let callerIsAdmin = AccessControl.isAdmin(accessControlState, caller);

    if (not (isOwnProfile or callerIsCompany or callerIsAdmin)) {
      Runtime.trap("Unauthorized: Can only view your own prediction or requires company/admin access");
    };

    let profile = switch (studentProfiles.get(studentId)) {
      case (null) { Runtime.trap("Student profile not found") };
      case (?p) { p };
    };

    let strengthsList = List.empty<Text>();
    let improvementList = List.empty<Text>();

    // Strengths
    if (profile.cgpa >= 8.0) { strengthsList.add("Strong academic performance (CGPA >= 8.0)") };
    if (profile.aptitudeTestScore >= 7.0) { strengthsList.add("Good aptitude test score") };
    if (profile.technicalTestScore >= 7.0) { strengthsList.add("Strong technical knowledge") };
    if (profile.communicationSkills >= 8) { strengthsList.add("Excellent communication skills") };
    if (profile.programmingSkills >= 8) { strengthsList.add("Strong programming skills") };
    if (profile.internships >= 2) { strengthsList.add("Solid internship experience") };
    if (profile.softSkills >= 8) { strengthsList.add("Strong soft skills") };

    // Improvement tips
    if (profile.cgpa < 7.0) { improvementList.add("Focus on improving your CGPA above 7.0") };
    if (profile.aptitudeTestScore < 7.0) { improvementList.add("Practice aptitude tests to improve your score") };
    if (profile.technicalTestScore < 7.0) { improvementList.add("Work on your technical skills") };
    if (profile.communicationSkills < 7) { improvementList.add("Focus on developing strong communication skills") };
    if (profile.programmingSkills < 7) { improvementList.add("Practice and improve programming skills") };
    if (profile.softSkills < 7) { improvementList.add("Enhance your soft skills (Time management, teamwork, etc.)") };
    if (profile.internships <= 0) { improvementList.add("Get internships for work experience") };

    {
      profile;
      strengths = strengthsList.toArray();
      improvementTips = improvementList.toArray();
    };
  };

  // Demo data seeding - admin only
  public shared ({ caller }) func seedDemoData() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Only admin can seed demo data");
    };

    let companyIds = [
      Principal.fromText("2vxsx-fae"),
      Principal.fromText("6tjfh-oy7f5-4ngmj-lvboi-h33di-bobu5-i6mwm-vldhu-c4oxa-cm4le-tae"),
      Principal.fromText("v2zya-p6gjs-87sdi-4exbb-3rkcd-tss2i-tkhan-chb4f-yraxz-piej7-fqe"),
    ];

    let companiesArray = [
      {
        id = companyIds[0];
        companyName = "TechGiant Solutions";
        industry = "Software Development";
        description = "Leading software development and IT consulting company.";
        minCGPARequirement = 7.0;
        minAptitudeRequirement = 6.5;
      },
      {
        id = companyIds[1];
        companyName = "FutureFinance Ltd.";
        industry = "Finance";
        description = "Innovative financial services and investment firm.";
        minCGPARequirement = 7.5;
        minAptitudeRequirement = 7.0;
      },
      {
        id = companyIds[2];
        companyName = "GreenEnergy Corp.";
        industry = "Renewable Energy";
        description = "Pioneering renewable energy company and manufacturer.";
        minCGPARequirement = 8.0;
        minAptitudeRequirement = 7.5;
      },
    ];

    companiesArray.forEach(
      func(company) {
        companyProfiles.add(company.id, company);
        userProfiles.add(company.id, {
          role = "company";
          name = company.companyName;
        });
      }
    );

    let studentIds = [
      Principal.fromText("pkyan-rth5r-xgt4j-mhe76-7qjlt-jt23h-lmtxw-lt6hx-4dqpg-zzxix-hqe"),
      Principal.fromText("u675n-mdwsc-6u3wm-g6q2g-zgfow-dhdy6-2vytx-7tvnf-dakjl-7bk3p-uqe"),
      Principal.fromText("t2fwr-vhb2r-nkpqi-ethwl-zi3nq-udxul-caopa-zqlq2-cdyhl-jbqp2-4ae"),
      Principal.fromText("lxev3-tvx7v-xkpoi-o37ew-ok7gz-n6hdh-thges-7d7ji-ss7qb-73lz2-uqe"),
      Principal.fromText("vbl7i-gj3oq-5yiqm-bmkhh-ku7vn-cj6cj-tbcky-y2y2r-c3pzc-xwcij-4ae"),
      Principal.fromText("2w4lc-5dx7r-lcdad-tsoqa-e5hhf-wc3xq-f6ydv-zdzev-3zmbh-iiywh-tae"),
      Principal.fromText("vtcew-dnk6k-otmso-u27ia-ozv7d-sibkc-2swyb-x3qoq-iuka2-2zmyl-zae"),
      Principal.fromText("nph3y-viupg-mntjp-l44mt-7nxss-lgqyy-2jtj2-3cxzm-bh52w-xau2h-6qe"),
      Principal.fromText("ghhxz-v7pzi-smbnr-p74ff-3ancj-ngi5u-yfakl-62xtv-2kbwk-73hw2-cae"),
      Principal.fromText("hldlo-ufrqq-32ubw-etzaz-5pjlk-ymoaz-bzx3q-lbkkc-7umr5-tu2xj-nae"),
    ];

    let studentsArray = [
      { id = studentIds[0]; fullName = "Alok Bhatt"; email = "alok.bhatt@example.com"; cgpa = 8.2; aptitudeTestScore = 7.4; technicalTestScore = 8.1; communicationSkills = 9; programmingSkills = 8; internships = 2; softSkills = 8; branch = "Computer Science"; graduationYear = 2024; placementScore = 0.0 },
      { id = studentIds[1]; fullName = "Priya Sinha"; email = "priya.sinha@example.com"; cgpa = 7.8; aptitudeTestScore = 8.0; technicalTestScore = 7.5; communicationSkills = 7; programmingSkills = 8; internships = 1; softSkills = 9; branch = "Electrical Engineering"; graduationYear = 2023; placementScore = 0.0 },
      { id = studentIds[2]; fullName = "Rohan Jha"; email = "rohan.jha@example.com"; cgpa = 6.7; aptitudeTestScore = 6.5; technicalTestScore = 7.0; communicationSkills = 8; programmingSkills = 6; internships = 0; softSkills = 7; branch = "Mechanical Engineering"; graduationYear = 2024; placementScore = 0.0 },
      { id = studentIds[3]; fullName = "Sneha Das"; email = "sneha.das@example.com"; cgpa = 8.8; aptitudeTestScore = 7.8; technicalTestScore = 8.4; communicationSkills = 9; programmingSkills = 9; internships = 3; softSkills = 8; branch = "Information Technology"; graduationYear = 2024; placementScore = 0.0 },
      { id = studentIds[4]; fullName = "Aman Mehra"; email = "aman.mehra@example.com"; cgpa = 7.1; aptitudeTestScore = 6.8; technicalTestScore = 7.2; communicationSkills = 6; programmingSkills = 7; internships = 1; softSkills = 8; branch = "Civil Engineering"; graduationYear = 2023; placementScore = 0.0 },
      { id = studentIds[5]; fullName = "Ritika Sharma"; email = "ritika.sharma@example.com"; cgpa = 9.0; aptitudeTestScore = 8.3; technicalTestScore = 8.8; communicationSkills = 8; programmingSkills = 10; internships = 2; softSkills = 8; branch = "Computer Science"; graduationYear = 2023; placementScore = 0.0 },
      { id = studentIds[6]; fullName = "Rahul Ghosh"; email = "rahul.ghosh@example.com"; cgpa = 7.5; aptitudeTestScore = 7.2; technicalTestScore = 7.3; communicationSkills = 7; programmingSkills = 8; internships = 1; softSkills = 7; branch = "Electronics"; graduationYear = 2024; placementScore = 0.0 },
      { id = studentIds[7]; fullName = "Nisha Kapoor"; email = "nisha.kapoor@example.com"; cgpa = 8.1; aptitudeTestScore = 8.0; technicalTestScore = 8.2; communicationSkills = 9; programmingSkills = 9; internships = 2; softSkills = 8; branch = "Mechanical Engineering"; graduationYear = 2024; placementScore = 0.0 },
      { id = studentIds[8]; fullName = "Ankit Reddy"; email = "ankit.reddy@example.com"; cgpa = 7.8; aptitudeTestScore = 7.5; technicalTestScore = 7.9; communicationSkills = 8; programmingSkills = 7; internships = 2; softSkills = 8; branch = "Electrical Engineering"; graduationYear = 2023; placementScore = 0.0 },
      { id = studentIds[9]; fullName = "Shreya Bhattacharya"; email = "shreya.bhattacharya@example.com"; cgpa = 8.5; aptitudeTestScore = 8.1; technicalTestScore = 8.6; communicationSkills = 9; programmingSkills = 9; internships = 3; softSkills = 9; branch = "Information Technology"; graduationYear = 2024; placementScore = 0.0 },
    ];

    studentsArray.forEach(
      func(student) {
        let score = calculatePlacementScore(student);
        let updatedProfile = { student with placementScore = score };
        studentProfiles.add(student.id, updatedProfile);
        userProfiles.add(student.id, {
          role = "student";
          name = student.fullName;
        });
      }
    );
  };
};
