import { useMemo, useState } from "react";
import { Gauge, HistoryChart, ScoreBar, SeverityBadge, Sparkline, StatCard } from "./components";
import {
  CATEGORIES,
  SEVERITIES,
  filterIssues,
  filterKeywords,
  filterPages,
  issuesToCsv,
  keywordChange,
  pageStatus,
  severityLabel,
  summarise,
  type AuditIssue,
  type IssueSortKey,
  type KeywordSortKey,
  type PageSortKey,
  type IssueCategory,
  type Severity,
} from "./model";
import { sampleHistory, sampleIssues, sampleKeywords, samplePages, sampleSite } from "./sampleData";
import "./styles.css";

export default function App() {
  const summary = useMemo(() => summarise(samplePages, sampleIssues, sampleKeywords), []);
  const history = useMemo(() => [...sampleHistory, { label: "Dec", score: summary.overall }], [summary.overall]);

  const [issueSearch, setIssueSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | "all">("all");
  const [issueSort, setIssueSort] = useState<IssueSortKey>("severity");
  const [selectedIssueId, setSelectedIssueId] = useState<string>(sampleIssues[0].id);

  const [pageSearch, setPageSearch] = useState("");
  const [pageStatusFilter, setPageStatusFilter] = useState("all");
  const [pageSort, setPageSort] = useState<PageSortKey>("scoreAsc");

  const [keywordSearch, setKeywordSearch] = useState("");
  const [keywordSort, setKeywordSort] = useState<KeywordSortKey>("position");
  const [notice, setNotice] = useState("");

  const pageById = useMemo(() => new Map(samplePages.map((page) => [page.id, page])), []);

  const filteredIssues = useMemo(
    () =>
      filterIssues(sampleIssues, {
        search: issueSearch,
        severity: severityFilter,
        category: categoryFilter,
        sort: issueSort,
      }),
    [issueSearch, severityFilter, categoryFilter, issueSort],
  );

  const selectedIssue: AuditIssue = sampleIssues.find((issue) => issue.id === selectedIssueId) ?? sampleIssues[0];

  const filteredPages = useMemo(
    () => filterPages(samplePages, { search: pageSearch, status: pageStatusFilter, sort: pageSort }),
    [pageSearch, pageStatusFilter, pageSort],
  );

  const filteredKeywords = useMemo(
    () => filterKeywords(sampleKeywords, { search: keywordSearch, sort: keywordSort }),
    [keywordSearch, keywordSort],
  );

  function exportIssues() {
    const blob = new Blob([issuesToCsv(filteredIssues, samplePages)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "seo-audit-issues.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${filteredIssues.length} issues to CSV.`);
  }

  const issueFiltersActive = issueSearch.trim() !== "" || severityFilter !== "all" || categoryFilter !== "all";

  return (
    <div className="page">
      <header className="hero">
        <div className="heroText">
          <p className="eyebrow light">Technical SEO audit</p>
          <h1>SEO Audit Dashboard</h1>
          <p className="heroLead">
            One clear view of site health for {sampleSite.name}. Scores, issues, keywords and pages sit together, so the
            next fix is always easy to choose.
          </p>
          <p className="sampleNote">
            Live demo with sample data. {sampleSite.domain} and every number below are invented, and the scores are
            computed in code from that sample set.
          </p>
        </div>
        <div className="heroActions">
          <span className="modePill">{sampleSite.auditLabel}</span>
          <button
            type="button"
            className="primaryButton light"
            onClick={exportIssues}
            disabled={filteredIssues.length === 0}
          >
            Export issues CSV
          </button>
          {notice ? (
            <p className="heroNotice" aria-live="polite">
              {notice}
            </p>
          ) : null}
        </div>
      </header>

      <main className="layout">
        <section className="panel summaryPanel" aria-label="Audit summary">
          <div className="gaugeColumn">
            <p className="labLabel">Health gauge</p>
            <Gauge score={summary.overall} label="Overall health" size="large" />
            <div className="severityChips">
              {SEVERITIES.map((severity) => (
                <button
                  key={severity.value}
                  type="button"
                  className={`severityChip chip-${severity.value} ${severityFilter === severity.value ? "active" : ""}`}
                  onClick={() => setSeverityFilter(severityFilter === severity.value ? "all" : severity.value)}
                >
                  <strong>{summary.severityCounts[severity.value]}</strong> {severity.label}
                </button>
              ))}
            </div>
          </div>
          <div className="findingsColumn">
            <div className="summaryText">
              <p className="labLabel">Findings summary</p>
              <h2>Site health at a glance</h2>
              <p>
                The overall score starts at 100 and loses points for every open issue. Severe issues cost more, and
                issues touching many pages cost more than issues touching one page. Fix the critical items first and the
                score follows.
              </p>
            </div>
            <div className="categoryGauges">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`categoryGauge ${categoryFilter === category ? "active" : ""}`}
                  onClick={() => setCategoryFilter(categoryFilter === category ? "all" : category)}
                  aria-label={`Filter issues to ${category}`}
                >
                  <Gauge score={summary.categoryScores[category]} label={category} />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="statsGrid" aria-label="Key numbers">
          <StatCard
            label="Pages audited"
            value={String(summary.pagesAudited)}
            detail={`Average page score ${summary.averagePageScore} out of 100`}
          />
          <StatCard
            label="Open issues"
            value={String(summary.openIssues)}
            detail={`Touching ${summary.affectedPages} of ${summary.pagesAudited} pages`}
            tone="toneAlert"
          />
          <StatCard
            label="Keywords in top 10"
            value={`${summary.keywordsInTopTen} of ${summary.keywordsTracked}`}
            detail={`${summary.keywordsInTopThree} already in the top 3`}
            tone="toneGood"
          />
          <StatCard
            label="Average position"
            value={String(summary.averagePosition)}
            detail={`Across ${summary.totalMonthlyVolume.toLocaleString("en-GB")} monthly searches tracked`}
          />
          <StatCard
            label="Slow pages"
            value={String(summary.slowPages)}
            detail={`Loading slower than 2.5 seconds, plus ${summary.missingMeta} missing meta descriptions`}
            tone="toneWarn"
          />
        </section>

        <section className="panel historyPanel" aria-label="Score history">
          <div className="panelHead">
            <div>
              <h2>Score history</h2>
              <p>Monthly sample audits. The December point is the computed score from the gauge above.</p>
            </div>
            <span className="historyDelta">
              Up {history[history.length - 1].score - history[0].score} points since {history[0].label}
            </span>
          </div>
          <HistoryChart points={history} />
        </section>

        <section className="panel" aria-label="Audit issues">
          <div className="panelHead">
            <div>
              <h2>Issues to fix</h2>
              <p>Grouped by severity. Select an issue to read the detail and the recommended fix.</p>
            </div>
          </div>
          <div className="toolbar">
            <label className="searchField">
              Search issues
              <input
                type="search"
                value={issueSearch}
                onChange={(event) => setIssueSearch(event.target.value)}
                placeholder="Title, category or keyword"
              />
            </label>
            <label>
              Severity
              <select
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value as Severity | "all")}
              >
                <option value="all">All severities</option>
                {SEVERITIES.map((severity) => (
                  <option key={severity.value} value={severity.value}>
                    {severity.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value as IssueCategory | "all")}
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              Sort by
              <select value={issueSort} onChange={(event) => setIssueSort(event.target.value as IssueSortKey)}>
                <option value="severity">Severity first</option>
                <option value="affected">Most pages affected</option>
                <option value="effort">Quickest fix first</option>
              </select>
            </label>
          </div>
          <p className="resultLine" aria-live="polite">
            Showing {filteredIssues.length} of {sampleIssues.length} issues.
            {issueFiltersActive ? (
              <button
                type="button"
                className="textButton"
                onClick={() => {
                  setIssueSearch("");
                  setSeverityFilter("all");
                  setCategoryFilter("all");
                }}
              >
                Clear filters
              </button>
            ) : null}
          </p>

          <div className="issuesGrid">
            <div className="issueGroups">
              {filteredIssues.length === 0 ? (
                <div className="emptyState">
                  <h3>No issues match</h3>
                  <p>Widen the search or clear the filters to see the full audit again.</p>
                </div>
              ) : (
                SEVERITIES.map((severity) => {
                  const group = filteredIssues.filter((issue) => issue.severity === severity.value);
                  if (group.length === 0) return null;
                  return (
                    <div key={severity.value} className="issueGroup">
                      <h3 className={`groupHead head-${severity.value}`}>
                        {severity.label}
                        <span>{group.length}</span>
                      </h3>
                      <ul className="issueList">
                        {group.map((issue) => (
                          <li key={issue.id}>
                            <button
                              type="button"
                              className={`issueCard ${selectedIssue.id === issue.id ? "active" : ""}`}
                              onClick={() => setSelectedIssueId(issue.id)}
                            >
                              <span className="issueCardTop">
                                <strong>{issue.title}</strong>
                                <SeverityBadge severity={issue.severity} />
                              </span>
                              <span className="issueMeta">
                                {issue.category} · {issue.pageIds.length}{" "}
                                {issue.pageIds.length === 1 ? "page" : "pages"} affected · {issue.effort} effort
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })
              )}
            </div>

            <aside className="issueDetail" aria-label="Issue detail">
              <div className="badgeRow">
                <SeverityBadge severity={selectedIssue.severity} />
                <span className="badge badgeNeutral">{selectedIssue.category}</span>
                <span className="badge badgeNeutral">{selectedIssue.effort} effort</span>
              </div>
              <h3>{selectedIssue.title}</h3>
              <p>{selectedIssue.description}</p>
              <h4>Recommended fix</h4>
              <p className="fixBox">{selectedIssue.recommendation}</p>
              <h4>Pages affected ({selectedIssue.pageIds.length})</h4>
              <ul className="affectedList">
                {selectedIssue.pageIds.map((pageId) => {
                  const page = pageById.get(pageId);
                  if (!page) return null;
                  return (
                    <li key={pageId}>
                      <span>{page.path}</span>
                      <ScoreBar score={page.score} />
                    </li>
                  );
                })}
              </ul>
              <p className="detailFoot">
                Severity {severityLabel(selectedIssue.severity).toLowerCase()} issues are weighted heaviest in the
                overall score, so clearing this one moves the gauge most.
              </p>
            </aside>
          </div>
        </section>

        <section className="panel" aria-label="Keyword rankings">
          <div className="panelHead">
            <div>
              <h2>Keyword rankings</h2>
              <p>Twelve week position trends drawn from the sample data. Lower positions rank higher.</p>
            </div>
          </div>
          <div className="toolbar toolbarCompact">
            <label className="searchField">
              Search keywords
              <input
                type="search"
                value={keywordSearch}
                onChange={(event) => setKeywordSearch(event.target.value)}
                placeholder="Keyword or landing page"
              />
            </label>
            <label>
              Sort by
              <select value={keywordSort} onChange={(event) => setKeywordSort(event.target.value as KeywordSortKey)}>
                <option value="position">Best position</option>
                <option value="volume">Monthly volume</option>
                <option value="change">Biggest improvement</option>
              </select>
            </label>
          </div>
          {filteredKeywords.length === 0 ? (
            <div className="emptyState">
              <h3>No keywords match</h3>
              <p>Try a shorter search term.</p>
            </div>
          ) : (
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Keyword</th>
                    <th scope="col">Position</th>
                    <th scope="col">Change, 4 weeks</th>
                    <th scope="col">Trend, 12 weeks</th>
                    <th scope="col">Monthly volume</th>
                    <th scope="col">Difficulty</th>
                    <th scope="col">Landing page</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredKeywords.map((keyword) => {
                    const position = keyword.trend[keyword.trend.length - 1];
                    const change = keywordChange(keyword);
                    return (
                      <tr key={keyword.id}>
                        <td>
                          <strong>{keyword.term}</strong>
                        </td>
                        <td>
                          <span
                            className={`positionPill ${position <= 3 ? "topThree" : position <= 10 ? "topTen" : ""}`}
                          >
                            {position}
                          </span>
                        </td>
                        <td>
                          {change > 0 ? (
                            <span className="changeUp">Up {change}</span>
                          ) : change < 0 ? (
                            <span className="changeDown">Down {Math.abs(change)}</span>
                          ) : (
                            <span className="changeFlat">No change</span>
                          )}
                        </td>
                        <td>
                          <Sparkline trend={keyword.trend} label={keyword.term} />
                        </td>
                        <td>{keyword.monthlyVolume.toLocaleString("en-GB")}</td>
                        <td>
                          <span className="difficulty" title={`Difficulty ${keyword.difficulty} out of 100`}>
                            <span className="difficultyTrack" aria-hidden="true">
                              <span className="difficultyFill" style={{ width: `${keyword.difficulty}%` }} />
                            </span>
                            {keyword.difficulty}
                          </span>
                        </td>
                        <td className="pathCell">{keyword.landingPage}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel" aria-label="Audited pages">
          <div className="panelHead">
            <div>
              <h2>Page level results</h2>
              <p>Every audited page with its score, content depth and load time.</p>
            </div>
          </div>
          <div className="toolbar">
            <label className="searchField">
              Search pages
              <input
                type="search"
                value={pageSearch}
                onChange={(event) => setPageSearch(event.target.value)}
                placeholder="Path or page title"
              />
            </label>
            <label>
              Status
              <select value={pageStatusFilter} onChange={(event) => setPageStatusFilter(event.target.value)}>
                <option value="all">All pages</option>
                <option>Healthy</option>
                <option>Needs work</option>
                <option>Critical</option>
              </select>
            </label>
            <label>
              Sort by
              <select value={pageSort} onChange={(event) => setPageSort(event.target.value as PageSortKey)}>
                <option value="scoreAsc">Lowest score first</option>
                <option value="scoreDesc">Highest score first</option>
                <option value="load">Slowest first</option>
                <option value="words">Most words first</option>
              </select>
            </label>
          </div>
          <p className="resultLine" aria-live="polite">
            Showing {filteredPages.length} of {samplePages.length} pages.
          </p>
          {filteredPages.length === 0 ? (
            <div className="emptyState">
              <h3>No pages match</h3>
              <p>Try a different search or status.</p>
            </div>
          ) : (
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col">Score</th>
                    <th scope="col">Status</th>
                    <th scope="col">Words</th>
                    <th scope="col">Meta description</th>
                    <th scope="col">H1 count</th>
                    <th scope="col">Internal links</th>
                    <th scope="col">Load time</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPages.map((page) => (
                    <tr key={page.id}>
                      <td>
                        <strong className="pathCell">{page.path}</strong>
                        <small className="cellSmall">{page.title}</small>
                      </td>
                      <td>
                        <ScoreBar score={page.score} />
                      </td>
                      <td>
                        <span className={`badge status-${pageStatus(page).replace(" ", "")}`}>{pageStatus(page)}</span>
                      </td>
                      <td>{page.wordCount.toLocaleString("en-GB")}</td>
                      <td>
                        <span className={page.metaState === "Good" ? "metaGood" : "metaBad"}>{page.metaState}</span>
                      </td>
                      <td className={page.h1Count === 1 ? "" : "cellAlert"}>{page.h1Count}</td>
                      <td>{page.internalLinks}</td>
                      <td className={page.loadSeconds > 2.5 ? "cellAlert" : ""}>{page.loadSeconds.toFixed(1)}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="footer">
          <p>
            Built by Ibrahim Khalil Ullah as a portfolio project in December 2026. Every score and summary number is
            computed in code from the sample audit data, and no real website was audited for this demo.
          </p>
        </footer>
      </main>
    </div>
  );
}
