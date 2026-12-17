import { describe, expect, it } from "vitest";
import {
  categoryScore,
  filterIssues,
  filterKeywords,
  filterPages,
  issuesToCsv,
  keywordChange,
  overallScore,
  pageStatus,
  summarise,
  type AuditIssue,
} from "./model";
import { sampleIssues, sampleKeywords, samplePages } from "./sampleData";

function makeIssue(overrides: Partial<AuditIssue>): AuditIssue {
  return {
    id: "test1",
    title: "Test issue",
    severity: "medium",
    category: "Technical",
    description: "Description",
    recommendation: "Fix it",
    effort: "Low",
    pageIds: ["p01"],
    ...overrides,
  };
}

describe("scoring", () => {
  it("gives a clean site a near perfect score", () => {
    expect(overallScore([], 10)).toBe(99);
  });

  it("punishes critical issues more than low issues", () => {
    const critical = overallScore([makeIssue({ severity: "critical" })], 10);
    const low = overallScore([makeIssue({ severity: "low" })], 10);
    expect(critical).toBeLessThan(low);
  });

  it("punishes issues touching many pages more than single page issues", () => {
    const wide = overallScore([makeIssue({ severity: "critical", pageIds: ["p01", "p02", "p03", "p04", "p05"] })], 10);
    const narrow = overallScore([makeIssue({ severity: "critical", pageIds: ["p01"] })], 10);
    expect(wide).toBeLessThan(narrow);
  });

  it("keeps category scores inside a sane range", () => {
    for (const category of ["Technical", "Content", "Links", "Performance"] as const) {
      const score = categoryScore(category, sampleIssues, samplePages.length);
      expect(score).toBeGreaterThanOrEqual(5);
      expect(score).toBeLessThanOrEqual(99);
    }
  });
});

describe("summary", () => {
  it("computes counts from the sample data", () => {
    const summary = summarise(samplePages, sampleIssues, sampleKeywords);
    expect(summary.pagesAudited).toBe(samplePages.length);
    expect(summary.openIssues).toBe(sampleIssues.length);
    const severityTotal = Object.values(summary.severityCounts).reduce((sum, count) => sum + count, 0);
    expect(severityTotal).toBe(sampleIssues.length);
    expect(summary.keywordsInTopTen).toBeLessThanOrEqual(summary.keywordsTracked);
    expect(summary.affectedPages).toBeLessThanOrEqual(summary.pagesAudited);
    expect(summary.overall).toBe(overallScore(sampleIssues, samplePages.length));
  });
});

describe("keyword change", () => {
  it("reports improvement as a positive number", () => {
    const keyword = {
      id: "k",
      term: "test",
      monthlyVolume: 100,
      difficulty: 10,
      landingPage: "/",
      trend: [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9],
    };
    expect(keywordChange(keyword)).toBe(4);
  });
});

describe("page status", () => {
  it("bands page scores", () => {
    const base = samplePages[0];
    expect(pageStatus({ ...base, score: 88 })).toBe("Healthy");
    expect(pageStatus({ ...base, score: 70 })).toBe("Needs work");
    expect(pageStatus({ ...base, score: 45 })).toBe("Critical");
  });
});

describe("filtering", () => {
  it("filters issues by severity and category together", () => {
    const rows = filterIssues(sampleIssues, {
      search: "",
      severity: "critical",
      category: "all",
      sort: "severity",
    });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((issue) => issue.severity === "critical")).toBe(true);
  });

  it("sorts issues with critical first", () => {
    const rows = filterIssues(sampleIssues, { search: "", severity: "all", category: "all", sort: "severity" });
    expect(rows[0].severity).toBe("critical");
    expect(rows[rows.length - 1].severity).toBe("low");
  });

  it("searches pages by path and filters by status", () => {
    const rows = filterPages(samplePages, { search: "blog", status: "all", sort: "scoreDesc" });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((page) => page.path.includes("blog"))).toBe(true);
    expect(rows[0].score).toBeGreaterThanOrEqual(rows[rows.length - 1].score);
  });

  it("sorts keywords by best position", () => {
    const rows = filterKeywords(sampleKeywords, { search: "", sort: "position" });
    const positions = rows.map((keyword) => keyword.trend[keyword.trend.length - 1]);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});

describe("csv export", () => {
  it("includes one row per issue plus the header", () => {
    const csv = issuesToCsv(sampleIssues, samplePages);
    expect(csv.split("\n")).toHaveLength(sampleIssues.length + 1);
    expect(csv).toContain("Pages affected");
  });

  it("quotes commas and quotes, and keeps formula looking text as plain text", () => {
    const csv = issuesToCsv(
      [
        makeIssue({
          title: 'Missing "alt", text',
          recommendation: "=SUM(A1:A9) is not a fix, write real alt text",
        }),
      ],
      samplePages,
    );
    expect(csv).toContain('"Missing ""alt"", text"');
    expect(csv).toContain('"\'=SUM(A1:A9) is not a fix, write real alt text"');
  });
});

describe("edge cases", () => {
  it("counts only affected pages that exist in the audit", () => {
    const summary = summarise(
      samplePages.slice(0, 2),
      [makeIssue({ pageIds: [samplePages[0].id, "missing-page", samplePages[0].id] })],
      [],
    );
    expect(summary.affectedPages).toBe(1);
    expect(summary.averagePosition).toBe(0);
  });

  it("handles a keyword with no trend yet", () => {
    const fresh = { id: "fresh", term: "fresh term", monthlyVolume: 10, difficulty: 5, landingPage: "/", trend: [] };
    const ranked = { ...fresh, id: "ranked", term: "ranked term", trend: [12, 9] };
    expect(keywordChange(fresh)).toBe(0);
    const rows = filterKeywords([fresh, ranked], { search: "", sort: "position" });
    expect(rows.map((keyword) => keyword.id)).toEqual(["ranked", "fresh"]);
    const summary = summarise([], [], [fresh, ranked]);
    expect(summary.averagePosition).toBe(9);
    expect(summary.keywordsInTopTen).toBe(1);
  });

  it("breaks sort ties in a stable readable order", () => {
    const issues = [
      makeIssue({ id: "b", title: "Beta issue", pageIds: ["p01", "p02"] }),
      makeIssue({ id: "a", title: "Alpha issue", pageIds: ["p03", "p04"] }),
    ];
    const rows = filterIssues(issues, { search: "", severity: "all", category: "all", sort: "affected" });
    expect(rows.map((issue) => issue.title)).toEqual(["Alpha issue", "Beta issue"]);
  });
});

describe("sample data integrity", () => {
  it("only references pages that exist", () => {
    const pageIds = new Set(samplePages.map((page) => page.id));
    for (const issue of sampleIssues) {
      expect(issue.pageIds.length).toBeGreaterThan(0);
      for (const pageId of issue.pageIds) expect(pageIds.has(pageId)).toBe(true);
    }
  });

  it("gives every keyword a twelve week trend", () => {
    for (const keyword of sampleKeywords) {
      expect(keyword.trend).toHaveLength(12);
      expect(keyword.trend.every((position) => position > 0)).toBe(true);
    }
  });
});
