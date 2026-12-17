export type Severity = "critical" | "high" | "medium" | "low";
export type IssueCategory = "Technical" | "Content" | "Links" | "Performance";

export interface PageAudit {
  id: string;
  path: string;
  title: string;
  score: number;
  wordCount: number;
  titleLength: number;
  metaState: "Good" | "Too short" | "Missing" | "Duplicated";
  h1Count: number;
  internalLinks: number;
  loadSeconds: number;
  indexable: boolean;
  crawledDaysAgo: number;
}

export interface AuditIssue {
  id: string;
  title: string;
  severity: Severity;
  category: IssueCategory;
  description: string;
  recommendation: string;
  effort: "Low" | "Medium" | "High";
  pageIds: string[];
}

export interface Keyword {
  id: string;
  term: string;
  monthlyVolume: number;
  difficulty: number;
  landingPage: string;
  // Ranking position for each of the last twelve weeks. Lower is better.
  trend: number[];
}

export interface AuditHistoryPoint {
  label: string;
  score: number;
}

export const SEVERITIES: { value: Severity; label: string; weight: number }[] = [
  { value: "critical", label: "Critical", weight: 5 },
  { value: "high", label: "High", weight: 3 },
  { value: "medium", label: "Medium", weight: 1.5 },
  { value: "low", label: "Low", weight: 0.6 },
];

export const CATEGORIES: IssueCategory[] = ["Technical", "Content", "Links", "Performance"];

export function severityLabel(severity: Severity): string {
  return SEVERITIES.find((item) => item.value === severity)?.label ?? severity;
}

function issuePenalty(issue: AuditIssue, totalPages: number): number {
  const weight = SEVERITIES.find((item) => item.value === issue.severity)?.weight ?? 1;
  const coverage = totalPages === 0 ? 0 : issue.pageIds.length / totalPages;
  return weight * (0.5 + coverage);
}

// The score starts at 100 and loses points for every open issue. Severe
// issues cost more, and issues touching many pages cost more than issues
// touching one page. Everything is computed from the sample data in code.
export function overallScore(issues: AuditIssue[], totalPages: number): number {
  const penalty = issues.reduce((sum, issue) => sum + issuePenalty(issue, totalPages), 0);
  return Math.max(5, Math.min(99, Math.round(100 - penalty)));
}

export function categoryScore(category: IssueCategory, issues: AuditIssue[], totalPages: number): number {
  const penalty = issues
    .filter((issue) => issue.category === category)
    .reduce((sum, issue) => sum + issuePenalty(issue, totalPages), 0);
  return Math.max(5, Math.min(99, Math.round(100 - penalty * 3)));
}

export function scoreBand(score: number): "strong" | "fair" | "weak" {
  if (score >= 80) return "strong";
  if (score >= 60) return "fair";
  return "weak";
}

export function scoreWord(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Strong";
  if (score >= 65) return "Fair";
  if (score >= 50) return "Needs work";
  return "At risk";
}

export function pageStatus(page: PageAudit): "Healthy" | "Needs work" | "Critical" {
  if (page.score >= 80) return "Healthy";
  if (page.score >= 60) return "Needs work";
  return "Critical";
}

export interface DashboardSummary {
  overall: number;
  categoryScores: Record<IssueCategory, number>;
  pagesAudited: number;
  averagePageScore: number;
  openIssues: number;
  severityCounts: Record<Severity, number>;
  affectedPages: number;
  keywordsTracked: number;
  keywordsInTopTen: number;
  keywordsInTopThree: number;
  averagePosition: number;
  totalMonthlyVolume: number;
  slowPages: number;
  missingMeta: number;
}

export function summarise(pages: PageAudit[], issues: AuditIssue[], keywords: Keyword[]): DashboardSummary {
  const severityCounts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const issue of issues) severityCounts[issue.severity] += 1;
  const knownPageIds = new Set(pages.map((page) => page.id));
  const affected = new Set<string>();
  for (const issue of issues) {
    for (const pageId of issue.pageIds) {
      if (knownPageIds.has(pageId)) affected.add(pageId);
    }
  }
  const positions = keywords
    .map((keyword) => keyword.trend[keyword.trend.length - 1])
    .filter((position): position is number => Number.isFinite(position));
  const categoryScores = Object.fromEntries(
    CATEGORIES.map((category) => [category, categoryScore(category, issues, pages.length)]),
  ) as Record<IssueCategory, number>;
  return {
    overall: overallScore(issues, pages.length),
    categoryScores,
    pagesAudited: pages.length,
    averagePageScore:
      pages.length === 0 ? 0 : Math.round(pages.reduce((sum, page) => sum + page.score, 0) / pages.length),
    openIssues: issues.length,
    severityCounts,
    affectedPages: affected.size,
    keywordsTracked: keywords.length,
    keywordsInTopTen: positions.filter((position) => position <= 10).length,
    keywordsInTopThree: positions.filter((position) => position <= 3).length,
    averagePosition:
      positions.length === 0
        ? 0
        : Math.round((positions.reduce((sum, position) => sum + position, 0) / positions.length) * 10) / 10,
    totalMonthlyVolume: keywords.reduce((sum, keyword) => sum + keyword.monthlyVolume, 0),
    slowPages: pages.filter((page) => page.loadSeconds > 2.5).length,
    missingMeta: pages.filter((page) => page.metaState === "Missing").length,
  };
}

export function keywordChange(keyword: Keyword): number {
  if (keyword.trend.length < 2) return 0;
  const current = keyword.trend[keyword.trend.length - 1];
  const fourWeeksAgo = keyword.trend[Math.max(0, keyword.trend.length - 5)];
  if (!Number.isFinite(current) || !Number.isFinite(fourWeeksAgo)) return 0;
  // A positive result means the position improved, since lower ranks higher.
  return fourWeeksAgo - current;
}

function csvCell(value: string | number): string {
  const raw = String(value);
  // A leading equals, plus, minus or at sign can be read as a formula when
  // the file opens in a spreadsheet, so plain text gets a leading apostrophe.
  const text = /^[=+\-@\t\r]/.test(raw.trimStart()) ? "'" + raw : raw;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function issuesToCsv(issues: AuditIssue[], pages: PageAudit[]): string {
  const pathById = new Map(pages.map((page) => [page.id, page.path]));
  const header = ["Issue", "Severity", "Category", "Effort", "Pages affected", "Example pages", "Recommendation"];
  const rows = issues.map((issue) =>
    [
      issue.title,
      severityLabel(issue.severity),
      issue.category,
      issue.effort,
      issue.pageIds.length,
      issue.pageIds
        .slice(0, 4)
        .map((pageId) => pathById.get(pageId) ?? pageId)
        .join(" "),
      issue.recommendation,
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}

export type IssueSortKey = "severity" | "affected" | "effort";
export type PageSortKey = "scoreAsc" | "scoreDesc" | "load" | "words";
export type KeywordSortKey = "position" | "volume" | "change";

const severityRank: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const effortRank = { Low: 0, Medium: 1, High: 2 } as const;

export function filterIssues(
  issues: AuditIssue[],
  filters: { search: string; severity: Severity | "all"; category: IssueCategory | "all"; sort: IssueSortKey },
): AuditIssue[] {
  const query = filters.search.trim().toLowerCase();
  const rows = issues.filter((issue) => {
    if (filters.severity !== "all" && issue.severity !== filters.severity) return false;
    if (filters.category !== "all" && issue.category !== filters.category) return false;
    if (!query) return true;
    return `${issue.title} ${issue.description} ${issue.category}`.toLowerCase().includes(query);
  });
  return [...rows].sort((a, b) => {
    if (filters.sort === "affected") {
      return b.pageIds.length - a.pageIds.length || a.title.localeCompare(b.title);
    }
    if (filters.sort === "effort") {
      return effortRank[a.effort] - effortRank[b.effort] || b.pageIds.length - a.pageIds.length;
    }
    return (
      severityRank[a.severity] - severityRank[b.severity] ||
      b.pageIds.length - a.pageIds.length ||
      a.title.localeCompare(b.title)
    );
  });
}

export function filterPages(
  pages: PageAudit[],
  filters: { search: string; status: string; sort: PageSortKey },
): PageAudit[] {
  const query = filters.search.trim().toLowerCase();
  const rows = pages.filter((page) => {
    if (filters.status !== "all" && pageStatus(page) !== filters.status) return false;
    if (!query) return true;
    return `${page.path} ${page.title}`.toLowerCase().includes(query);
  });
  return [...rows].sort((a, b) => {
    const byPath = a.path.localeCompare(b.path);
    if (filters.sort === "scoreDesc") return b.score - a.score || byPath;
    if (filters.sort === "load") return b.loadSeconds - a.loadSeconds || byPath;
    if (filters.sort === "words") return b.wordCount - a.wordCount || byPath;
    return a.score - b.score || byPath;
  });
}

export function filterKeywords(keywords: Keyword[], filters: { search: string; sort: KeywordSortKey }): Keyword[] {
  const query = filters.search.trim().toLowerCase();
  const rows = keywords.filter(
    (keyword) => !query || `${keyword.term} ${keyword.landingPage}`.toLowerCase().includes(query),
  );
  return [...rows].sort((a, b) => {
    const byTerm = a.term.localeCompare(b.term);
    if (filters.sort === "volume") return b.monthlyVolume - a.monthlyVolume || byTerm;
    if (filters.sort === "change") return keywordChange(b) - keywordChange(a) || byTerm;
    const positionA = a.trend[a.trend.length - 1];
    const positionB = b.trend[b.trend.length - 1];
    // A keyword with no trend yet sorts after every ranked keyword.
    if (!Number.isFinite(positionA) && !Number.isFinite(positionB)) return byTerm;
    if (!Number.isFinite(positionA)) return 1;
    if (!Number.isFinite(positionB)) return -1;
    return positionA - positionB || byTerm;
  });
}
