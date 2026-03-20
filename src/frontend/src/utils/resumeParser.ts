export interface ParsedResume {
  fullName?: string;
  email?: string;
  cgpa?: number;
  branch?: string;
  graduationYear?: number;
  programmingSkills?: number;
  communicationSkills?: number;
  softSkills?: number;
  internships?: number;
  technicalTestScore?: number;
  aptitudeTestScore?: number;
  detectedSkills: string[];
  projects?: number;
  certifications?: number;
  achievementsCount?: number;
}

export interface ResumeVerdict {
  verdict: "accepted" | "moderate" | "rejected";
  workReady: boolean;
  workReadyLabel: string;
  workReadySummary: string;
  reasons: string[];
  rejectionReasons: string[];
  improvements: string[];
  missingSkills: string[];
  categoryScores: {
    academics: number;
    technicalSkills: number;
    softSkills: number;
    experience: number;
  };
}

const TECH_KEYWORDS = [
  "Python",
  "Java",
  "C++",
  "JavaScript",
  "TypeScript",
  "React",
  "Node",
  "Node.js",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "HTML",
  "CSS",
  "Angular",
  "Vue",
  "Django",
  "Flask",
  "Spring",
  "Git",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "GCP",
  "TensorFlow",
  "PyTorch",
  "Machine Learning",
  "Deep Learning",
  "Data Science",
  "NLP",
  "Computer Vision",
  "REST",
  "GraphQL",
  "Linux",
  "Bash",
  "Scala",
  "Go",
  "Rust",
  "Swift",
  "Kotlin",
  "R",
  "MATLAB",
  "Hadoop",
  "Spark",
  "Tableau",
  "Power BI",
  "Excel",
  "NumPy",
  "Pandas",
  "Scikit-learn",
  "Data Structures",
  "Algorithms",
  "DBMS",
  "Operating Systems",
  "Networking",
  "OOP",
  "System Design",
];

const BRANCHES = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Data Science",
  "Artificial Intelligence",
];

const BRANCH_ALIASES: Record<string, string> = {
  CSE: "Computer Science",
  CS: "Computer Science",
  IT: "Information Technology",
  ECE: "Electronics & Communication",
  Electronics: "Electronics & Communication",
  EEE: "Electrical Engineering",
  Electrical: "Electrical Engineering",
  ME: "Mechanical Engineering",
  Mechanical: "Mechanical Engineering",
  CE: "Civil Engineering",
  Civil: "Civil Engineering",
  Chemical: "Chemical Engineering",
  DS: "Data Science",
  AI: "Artificial Intelligence",
  "Machine Learning": "Artificial Intelligence",
};

export function parseResumeText(text: string): ParsedResume {
  const lines = text
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const result: ParsedResume = { detectedSkills: [] };

  const emailMatch = text.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
  );
  if (emailMatch) result.email = emailMatch[0];

  const nameLabel = text.match(/(?:Name|Full Name)\s*[:\-]\s*(.+)/i);
  if (nameLabel) {
    result.fullName = nameLabel[1].trim();
  } else if (lines.length > 0) {
    const firstLine = lines[0];
    if (
      !firstLine.includes("@") &&
      !/\d/.test(firstLine) &&
      firstLine.split(" ").length <= 5
    ) {
      result.fullName = firstLine;
    }
  }

  const cgpaMatch =
    text.match(/(?:CGPA|GPA|CPI|Score)\s*[:\-]?\s*(\d+\.?\d*)\s*\/\s*10/i) ||
    text.match(/(?:CGPA|GPA|CPI)\s*[:\-]?\s*(\d+\.?\d*)/i) ||
    text.match(/(\d+\.\d+)\s*\/\s*10/);
  if (cgpaMatch) {
    const val = Number.parseFloat(cgpaMatch[1]);
    if (val >= 0 && val <= 10) result.cgpa = val;
  }

  for (const branch of BRANCHES) {
    if (text.toLowerCase().includes(branch.toLowerCase())) {
      result.branch = branch;
      break;
    }
  }
  if (!result.branch) {
    for (const [alias, canonical] of Object.entries(BRANCH_ALIASES)) {
      const re = new RegExp(`\\b${alias}\\b`, "i");
      if (re.test(text)) {
        result.branch = canonical;
        break;
      }
    }
  }

  const yearMatches = text.match(/\b(20[2-3]\d)\b/g);
  if (yearMatches) {
    const years = yearMatches.map(Number).filter((y) => y >= 2020 && y <= 2035);
    if (years.length) result.graduationYear = Math.max(...years);
  }

  const detected: string[] = [];
  for (const kw of TECH_KEYWORDS) {
    const re = new RegExp(`\\b${kw.replace(/[+.]/g, "\\$&")}\\b`, "i");
    if (re.test(text)) detected.push(kw);
  }
  result.detectedSkills = detected;

  const kwCount = detected.length;
  if (kwCount >= 15) result.programmingSkills = 10;
  else if (kwCount >= 12) result.programmingSkills = 9;
  else if (kwCount >= 9) result.programmingSkills = 8;
  else if (kwCount >= 7) result.programmingSkills = 7;
  else if (kwCount >= 5) result.programmingSkills = 6;
  else if (kwCount >= 3) result.programmingSkills = 5;
  else if (kwCount >= 2) result.programmingSkills = 4;
  else if (kwCount >= 1) result.programmingSkills = 3;

  const commKeywords = [
    "communication",
    "presentation",
    "public speaking",
    "leadership",
    "negotiation",
    "interpersonal",
    "verbal",
    "written communication",
  ];
  const commCount = commKeywords.filter((k) =>
    text.toLowerCase().includes(k),
  ).length;
  if (commCount >= 4) result.communicationSkills = 9;
  else if (commCount >= 3) result.communicationSkills = 8;
  else if (commCount >= 2) result.communicationSkills = 7;
  else if (commCount >= 1) result.communicationSkills = 6;

  const softKeywords = [
    "teamwork",
    "team player",
    "leadership",
    "problem solving",
    "problem-solving",
    "adaptability",
    "critical thinking",
    "time management",
    "collaboration",
    "initiative",
    "self-motivated",
  ];
  const softCount = softKeywords.filter((k) =>
    text.toLowerCase().includes(k),
  ).length;
  if (softCount >= 5) result.softSkills = 9;
  else if (softCount >= 3) result.softSkills = 8;
  else if (softCount >= 2) result.softSkills = 7;
  else if (softCount >= 1) result.softSkills = 6;

  const internMatches = text.match(
    /\b(internship|intern at|summer intern|industrial training|work experience)\b/gi,
  );
  if (internMatches) result.internships = Math.min(internMatches.length, 5);

  const projectMatches = text.match(
    /\b(project|built|developed|created|implemented|deployed)\b/gi,
  );
  result.projects = projectMatches ? Math.min(projectMatches.length, 10) : 0;

  const certMatches = text.match(
    /\b(certification|certified|certificate|course|udemy|coursera|nptel|aws certified|google certified)\b/gi,
  );
  result.certifications = certMatches ? Math.min(certMatches.length, 5) : 0;

  const achieveMatches = text.match(
    /\b(award|winner|rank|merit|gold|silver|bronze|scholarship|hackathon|competition|olympiad|topper)\b/gi,
  );
  result.achievementsCount = achieveMatches
    ? Math.min(achieveMatches.length, 5)
    : 0;

  return result;
}

export function calculateResumeScore(parsed: ParsedResume): number {
  const cgpa = parsed.cgpa ?? 7;
  const comm = parsed.communicationSkills ?? 5;
  const prog = parsed.programmingSkills ?? 5;
  const soft = parsed.softSkills ?? 5;
  const internships = parsed.internships ?? 0;
  const projects = parsed.projects ?? 0;
  const certs = parsed.certifications ?? 0;

  const raw =
    cgpa * 3 +
    comm * 5 +
    prog * 8 +
    internships * 8 +
    soft * 4 +
    Math.min(projects, 5) * 2 +
    Math.min(certs, 3) * 3;
  return Math.min(100, Math.round(raw / 10));
}

export function generateResumeVerdict(
  parsed: ParsedResume,
  score: number,
): ResumeVerdict {
  const cgpa = parsed.cgpa ?? 0;
  const internships = parsed.internships ?? 0;
  const programmingSkills = parsed.programmingSkills ?? 0;
  const communicationSkills = parsed.communicationSkills ?? 0;
  const softSkills = parsed.softSkills ?? 0;
  const detectedSkills = parsed.detectedSkills;
  const projects = parsed.projects ?? 0;
  const certifications = parsed.certifications ?? 0;

  const academicsScore =
    cgpa > 0 ? Math.min(100, Math.round((cgpa / 10) * 100)) : 0;
  const technicalScore = Math.min(
    100,
    Math.round(
      (programmingSkills / 10) * 60 +
        (detectedSkills.length >= 10 ? 25 : detectedSkills.length * 2.5) +
        Math.min(certifications, 3) * 5,
    ),
  );
  const softScore = Math.min(
    100,
    Math.round((communicationSkills / 10) * 50 + (softSkills / 10) * 50),
  );
  const experienceScore = Math.min(
    100,
    Math.round(internships * 20 + Math.min(projects, 5) * 8),
  );

  let verdict: ResumeVerdict["verdict"];
  if (score >= 75) verdict = "accepted";
  else if (score >= 50) verdict = "moderate";
  else verdict = "rejected";

  const criticalIssues: string[] = [];
  if (cgpa > 0 && cgpa < 6.0)
    criticalIssues.push("CGPA below 6.0 — disqualifying for most companies");
  if (detectedSkills.length === 0)
    criticalIssues.push("No technical skills found in resume");
  if (programmingSkills < 3)
    criticalIssues.push("Insufficient programming skills mentioned");

  const workReady = score >= 65 && criticalIssues.length === 0;
  const partiallyReady = score >= 45 && criticalIssues.length === 0;

  let workReadyLabel: string;
  let workReadySummary: string;

  if (workReady) {
    workReadyLabel = "Ready for Work";
    workReadySummary =
      score >= 80
        ? "This resume shows a strong candidate ready for placement."
        : "This candidate meets core placement criteria and is ready to apply.";
  } else if (partiallyReady) {
    workReadyLabel = "Partially Ready";
    workReadySummary =
      "Some key areas need improvement before this candidate is fully placement-ready.";
  } else {
    workReadyLabel = "Not Ready for Work";
    workReadySummary =
      criticalIssues.length > 0
        ? criticalIssues[0]
        : "This resume needs significant improvement before placement applications.";
  }

  const reasons: string[] = [];
  if (score >= 50) {
    if (cgpa >= 8.5)
      reasons.push(
        `Excellent CGPA ${cgpa.toFixed(1)}/10 — top academic performer`,
      );
    else if (cgpa >= 8) reasons.push(`Strong CGPA of ${cgpa.toFixed(1)}/10`);
    else if (cgpa >= 7)
      reasons.push(
        `Good CGPA (${cgpa.toFixed(1)}/10) meets industry threshold`,
      );
    if (internships >= 2)
      reasons.push(
        `${internships} internship(s) demonstrate real-world experience`,
      );
    else if (internships === 1)
      reasons.push("Internship experience adds credibility");
    if (programmingSkills >= 8)
      reasons.push("Strong programming skill set identified");
    if (detectedSkills.length >= 10)
      reasons.push(
        `Diverse tech stack — ${detectedSkills.length} skills detected`,
      );
    else if (detectedSkills.length >= 5)
      reasons.push(`${detectedSkills.length} technical skills detected`);
    if (communicationSkills >= 7)
      reasons.push("Communication skills well-highlighted");
    if (softSkills >= 7) reasons.push("Strong soft skills profile shown");
    if (projects >= 3)
      reasons.push(`${projects} project mentions show hands-on work`);
    if (certifications >= 2)
      reasons.push(`${certifications} certifications show continuous learning`);
  }

  const rejectionReasons: string[] = [];
  if (cgpa > 0 && cgpa < 6.0)
    rejectionReasons.push(
      `CGPA ${cgpa.toFixed(1)}/10 is below the 6.0 minimum cutoff`,
    );
  else if (cgpa > 0 && cgpa < 7.0)
    rejectionReasons.push(
      `CGPA ${cgpa.toFixed(1)}/10 — many companies require 7.0+`,
    );
  if (cgpa === 0)
    rejectionReasons.push(
      "CGPA not found — add your academic score to the resume",
    );
  if (internships === 0)
    rejectionReasons.push("No internship experience detected");
  if (programmingSkills < 4)
    rejectionReasons.push(
      `Very limited programming skills detected (${detectedSkills.length} skill${detectedSkills.length !== 1 ? "s" : ""} found)`,
    );
  if (detectedSkills.length < 3)
    rejectionReasons.push(
      "Too few technical skills — add a dedicated Skills section",
    );
  if (communicationSkills < 5)
    rejectionReasons.push("Communication skills not highlighted");
  if (softSkills < 4)
    rejectionReasons.push(
      "Soft skills absent — add teamwork, problem-solving, adaptability",
    );
  if (projects < 2)
    rejectionReasons.push(
      "No projects mentioned — add academic or personal projects",
    );

  const improvements: string[] = [];
  if (cgpa > 0 && cgpa < 7)
    improvements.push(
      "Aim for 7.0+ CGPA — focus on key subjects and exam performance",
    );
  if (internships === 0)
    improvements.push(
      "Apply for internships or add personal/open-source projects",
    );
  if (detectedSkills.length < 5)
    improvements.push(
      "Add a Skills section: Python/Java, SQL, Git, React, etc.",
    );
  if (communicationSkills < 6)
    improvements.push(
      "Mention presentations, club activities, or team leadership roles",
    );
  if (softSkills < 5)
    improvements.push(
      "Add: teamwork, problem-solving, time management, adaptability",
    );
  if (certifications < 1)
    improvements.push("Add certifications from Coursera, NPTEL, or AWS");
  if (projects < 2)
    improvements.push(
      "Add 2-3 projects with tech stack, your role, and outcomes",
    );

  const importantSkills = [
    "Python",
    "Java",
    "SQL",
    "JavaScript",
    "Git",
    "React",
    "Data Structures",
    "OOP",
    "System Design",
    "Algorithms",
  ];
  const detectedLower = detectedSkills.map((s) => s.toLowerCase());
  const missingSkills = importantSkills
    .filter((s) => !detectedLower.includes(s.toLowerCase()))
    .slice(0, 6);

  return {
    verdict,
    workReady,
    workReadyLabel,
    workReadySummary,
    reasons,
    rejectionReasons,
    improvements,
    missingSkills,
    categoryScores: {
      academics: academicsScore,
      technicalSkills: technicalScore,
      softSkills: softScore,
      experience: experienceScore,
    },
  };
}
