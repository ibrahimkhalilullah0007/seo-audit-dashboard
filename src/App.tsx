import { useEffect, useMemo, useState } from "react";

type Severity = "Critical" | "Warning" | "Notice";
type PageItem = {
  id: number;
  site: string;
  path: string;
  title: string;
  score: number;
  words: number;
  loadSeconds: number;
  issues: number;
};
type Issue = {
  id: number;
  pageId: number;
  severity: Severity;
  name: string;
  detail: string;
  fix: string;
  impact: string;
};
type Keyword = {
  id: number;
  term: string;
  position: number;
  previous: number;
  volume: number;
  difficulty: number;
  page: string;
};

const samplePages: PageItem[] = [
  { id: 1, site: "Sample Store", path: "/shoes/running", title: "Running Shoes Guide", score: 82, words: 1840, loadSeconds: 1.8, issues: 4 },
  { id: 2, site: "Sample Store", path: "/blog/seo basics", title: "SEO Basics for Beginners", score: 64, words: 920, loadSeconds: 3.4, issues: 9 },
  { id: 3, site: "Sample Clinic Site", path: "/services", title: "Our Services", score: 91, words: 1320, loadSeconds: 1.2, issues: 2 },
  { id: 4, site: "Sample Clinic Site", path: "/contact", title: "Contact and Location", score: 73, words: 410, loadSeconds: 2.1, issues: 6 },
  { id: 5, site: "Sample Travel Blog", path: "/guides/dhaka", title: "Dhaka Travel Guide", score: 58, words: 760, loadSeconds: 4.2, issues: 12 },
  { id: 6, site: "Sample Travel Blog", path: "/guides/cox bazar", title: "Cox Bazar Travel Guide", score: 88, words: 2210, loadSeconds: 1.5, issues: 3 },
];

const sampleIssues: Issue[] = [
  { id: 1, pageId: 2, severity: "Critical", name: "Missing meta description", detail: "The page has no meta description, so search engines must guess the summary shown in results.", fix: "Write a clear summary of about 150 characters that names the topic and the reader benefit.", impact: "High" },
  { id: 2, pageId: 2, severity: "Warning", name: "Title is too long", detail: "The title may be cut short in search results and lose its strongest words.", fix: "Shorten the title and place the main keyword near the start.", impact: "Medium" },
  { id: 3, pageId: 5, severity: "Critical", name: "Slow page load", detail: "The page takes more than four seconds to load on a mobile connection in this sample audit.", fix: "Compress large images, remove unused scripts, and cache static files.", impact: "High" },
  { id: 4, pageId: 5, severity: "Warning", name: "Images without alt text", detail: "Several images have no alt text, which hurts accessibility and image search.", fix: "Add short descriptive alt text to every meaningful image.", impact: "Medium" },
  { id: 5, pageId: 1, severity: "Notice", name: "Thin internal linking", detail: "Only two internal links point to this page from related guides.", fix: "Link to this page from the buying guide and the size guide with clear anchor text.", impact: "Low" },
  { id: 6, pageId: 4, severity: "Warning", name: "Heading order needs work", detail: "The page jumps from a main heading to a small heading and skips a level.", fix: "Use headings in order so readers and search engines can follow the structure.", impact: "Medium" },
  { id: 7, pageId: 3, severity: "Notice", name: "One image is large", detail: "A banner image is larger than needed for its display size.", fix: "Resize the banner and serve a modern image format.", impact: "Low" },
  { id: 8, pageId: 6, severity: "Notice", name: "Add structured data", detail: "The guide could qualify for richer search results with article structured data.", fix: "Add article structured data with author and publish date fields.", impact: "Low" },
];

const sampleKeywords: Keyword[] = [
  { id: 1, term: "running shoes guide", position: 4, previous: 7, volume: 12100, difficulty: 42, page: "/shoes/running" },
  { id: 2, term: "seo basics", position: 11, previous: 9, volume: 33100, difficulty: 68, page: "/blog/seo basics" },
  { id: 3, term: "clinic services near me", position: 3, previous: 5, volume: 8100, difficulty: 35, page: "/services" },
  { id: 4, term: "dhaka travel guide", position: 14, previous: 18, volume: 22200, difficulty: 54, page: "/guides/dhaka" },
  { id: 5, term: "cox bazar travel guide", position: 6, previous: 6, volume: 18100, difficulty: 47, page: "/guides/cox bazar" },
  { id: 6, term: "best running shoes", position: 8, previous: 12, volume: 49500, difficulty: 71, page: "/shoes/running" },
];

const storageKey = "seoAuditDashboardPagesV1";

function loadPages(): PageItem[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as PageItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    return samplePages;
  }
  return samplePages;
}

function scoreLabel(score: number): string {
  if (score >= 85) return "Strong";
  if (score >= 70) return "Good";
  if (score >= 55) return "Needs work";
  return "Weak";
}

function scoreColor(score: number): string {
  if (score >= 85) return "#0f9d6c";
  if (score >= 70) return "#2f80ed";
  if (score >= 55) return "#e8a13a";
  return "#d64545";
}

export default function App() {
  const [pages, setPages] = useState<PageItem[]>(loadPages);
  const [query, setQuery] = useState("");
  const [siteFilter, setSiteFilter] = useState("All sites");
  const [severityFilter, setSeverityFilter] = useState("All levels");
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(sampleIssues[0]);
  const [selectedPage, setSelectedPage] = useState<PageItem | null>(samplePages[0]);
  const [form, setForm] = useState({ site: "", path: "", title: "", words: "" });
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(pages));
  }, [pages]);

  const sites = useMemo(() => ["All sites", ...Array.from(new Set(pages.map((p) => p.site)))], [pages]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pages.filter((p) => {
      const matchesSite = siteFilter === "All sites" || p.site === siteFilter;
      const matchesQuery =
        q.length === 0 ||
        p.title.toLowerCase().includes(q) ||
        p.path.toLowerCase().includes(q) ||
        p.site.toLowerCase().includes(q);
      return matchesSite && matchesQuery;
    });
  }, [pages, query, siteFilter]);

  const filteredIssues = useMemo(() => {
    return sampleIssues.filter((issue) => severityFilter === "All levels" || issue.severity === severityFilter);
  }, [severityFilter]);

  const averageScore = pages.length ? Math.round(pages.reduce((sum, p) => sum + p.score, 0) / pages.length) : 0;
  const totalIssues = pages.reduce((sum, p) => sum + p.issues, 0);
  const criticalCount = sampleIssues.filter((i) => i.severity === "Critical").length;
  const topTenCount = sampleKeywords.filter((k) => k.position <= 10).length;
  const maxVolume = Math.max(...sampleKeywords.map((k) => k.volume));
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference * (1 - averageScore / 100);

  function addPage(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: string[] = [];
    const words = Number(form.words);
    if (form.site.trim().length < 3) nextErrors.push("Enter a site name with at least three characters.");
    if (!form.path.trim().startsWith("/")) nextErrors.push("The page path must start with a slash, for example /services.");
    if (form.title.trim().length < 5) nextErrors.push("Enter a page title with at least five characters.");
    if (!Number.isFinite(words) || words < 50) nextErrors.push("Enter a word count of fifty or more.");
    setErrors(nextErrors);
    if (nextErrors.length > 0) return;

    const score = Math.max(45, Math.min(96, Math.round(55 + Math.min(words, 2200) / 55)));
    const page: PageItem = {
      id: Date.now(),
      site: form.site.trim(),
      path: form.path.trim(),
      title: form.title.trim(),
      score,
      words,
      loadSeconds: 2.0,
      issues: score >= 85 ? 2 : score >= 70 ? 5 : 8,
    };
    setPages((current) => [page, ...current]);
    setSelectedPage(page);
    setForm({ site: "", path: "", title: "", words: "" });
    setNotice("Page added with a sample audit score. Your list is saved in this browser.");
  }

  function removePage(id: number) {
    setPages((current) => current.filter((p) => p.id !== id));
    setNotice("Page removed from your saved list.");
  }

  function resetSample() {
    setPages(samplePages);
    setSelectedPage(samplePages[0]);
    setNotice("Sample data restored.");
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Portfolio project by Ibrahim Khalil Ullah</p>
          <h1>SEO Audit Dashboard</h1>
          <p className="lede">
            See page health, fix the issues that matter most, and track keyword movement in one clear view.
            Built with React and TypeScript using sample data only.
          </p>
          <div className="heroActions">
            <span className="pill">Sample data only</span>
            <span className="pill light">Saved in your browser</span>
            <button className="ghostButton" onClick={resetSample}>Restore sample data</button>
          </div>
        </div>
        <div className="gaugeCard" aria-label="Average audit score">
          <svg viewBox="0 0 140 140" className="gauge" role="img">
            <circle cx="70" cy="70" r="54" className="gaugeTrack" />
            <circle
              cx="70"
              cy="70"
              r="54"
              className="gaugeValue"
              stroke={scoreColor(averageScore)}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
            <text x="70" y="68" textAnchor="middle" className="gaugeNumber">{averageScore}</text>
            <text x="70" y="90" textAnchor="middle" className="gaugeText">out of 100</text>
          </svg>
          <p>Average score across {pages.length} pages. Current level: {scoreLabel(averageScore)}.</p>
        </div>
      </header>

      <section className="stats">
        <article className="statCard"><span>Pages audited</span><strong>{pages.length}</strong><small>Across {sites.length - 1} sample sites</small></article>
        <article className="statCard"><span>Open issues</span><strong>{totalIssues}</strong><small>{criticalCount} critical in the sample issue list</small></article>
        <article className="statCard"><span>Keywords in top ten</span><strong>{topTenCount} of {sampleKeywords.length}</strong><small>Based on sample positions</small></article>
        <article className="statCard"><span>Fastest page</span><strong>{pages.length ? Math.min(...pages.map((p) => p.loadSeconds)).toFixed(1) : "0.0"}s</strong><small>Sample load time</small></article>
      </section>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      <main className="layout">
        <section className="panel wide">
          <div className="panelHead">
            <div>
              <h2>Audited pages</h2>
              <p>Search by title, path, or site. Select a page to inspect it.</p>
            </div>
            <div className="controls">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages" aria-label="Search pages" />
              <select value={siteFilter} onChange={(e) => setSiteFilter(e.target.value)} aria-label="Filter by site">
                {sites.map((site) => <option key={site}>{site}</option>)}
              </select>
            </div>
          </div>

          {filteredPages.length === 0 ? (
            <div className="empty">
              <h3>No pages match your search</h3>
              <p>Try a shorter search word, choose all sites, or add a new page with the form below.</p>
              <button onClick={() => { setQuery(""); setSiteFilter("All sites"); }}>Clear search and filter</button>
            </div>
          ) : (
            <div className="pageGrid">
              {filteredPages.map((page) => (
                <article key={page.id} className={selectedPage?.id === page.id ? "pageCard selected" : "pageCard"}>
                  <div className="pageTop">
                    <span className="siteTag">{page.site}</span>
                    <span className="scoreBadge" style={{ background: scoreColor(page.score) }}>{page.score}</span>
                  </div>
                  <h3>{page.title}</h3>
                  <p className="path">{page.path}</p>
                  <div className="bar"><span style={{ width: page.score + "%", background: scoreColor(page.score) }} /></div>
                  <dl>
                    <div><dt>Level</dt><dd>{scoreLabel(page.score)}</dd></div>
                    <div><dt>Words</dt><dd>{page.words.toLocaleString()}</dd></div>
                    <div><dt>Load</dt><dd>{page.loadSeconds.toFixed(1)} seconds</dd></div>
                    <div><dt>Issues</dt><dd>{page.issues}</dd></div>
                  </dl>
                  <div className="cardActions">
                    <button onClick={() => setSelectedPage(page)}>Inspect page</button>
                    <button className="danger" onClick={() => removePage(page.id)}>Remove</button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {selectedPage ? (
            <div className="detailBox">
              <h3>Selected page: {selectedPage.title}</h3>
              <p>
                This page scores {selectedPage.score} out of 100 with {selectedPage.words.toLocaleString()} words and a sample load time of {selectedPage.loadSeconds.toFixed(1)} seconds.
                {selectedPage.score >= 85
                  ? " It is in strong shape. Keep content fresh and protect its internal links."
                  : selectedPage.score >= 70
                    ? " It is close. Fix warnings first, then improve depth and internal links."
                    : " Start with critical issues, speed, and missing search basics before adding more content."}
              </p>
            </div>
          ) : null}
        </section>

        <section className="panel">
          <div className="panelHead">
            <div>
              <h2>Issues by severity</h2>
              <p>Filter the sample issue list and open one for the fix.</p>
            </div>
            <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} aria-label="Filter by severity">
              <option>All levels</option>
              <option>Critical</option>
              <option>Warning</option>
              <option>Notice</option>
            </select>
          </div>
          <div className="severityBars">
            {(["Critical", "Warning", "Notice"] as Severity[]).map((level) => {
              const count = sampleIssues.filter((i) => i.severity === level).length;
              return (
                <div key={level} className="severityRow">
                  <span>{level}</span>
                  <div className="bar"><span className={"fill" + level} style={{ width: (count / sampleIssues.length) * 100 + "%" }} /></div>
                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
          <div className="issueList">
            {filteredIssues.map((issue) => (
              <button key={issue.id} className={selectedIssue?.id === issue.id ? "issueItem active" : "issueItem"} onClick={() => setSelectedIssue(issue)}>
                <span className={"tag " + issue.severity.toLowerCase()}>{issue.severity}</span>
                <span>{issue.name}</span>
              </button>
            ))}
          </div>
          {selectedIssue ? (
            <div className="detailBox">
              <h3>{selectedIssue.name}</h3>
              <p>{selectedIssue.detail}</p>
              <p><strong>Recommended fix:</strong> {selectedIssue.fix}</p>
              <p><strong>Expected impact:</strong> {selectedIssue.impact}</p>
            </div>
          ) : null}
        </section>

        <section className="panel wide">
          <div className="panelHead">
            <div>
              <h2>Keyword positions</h2>
              <p>Sample monthly search volume with position movement since the last sample check.</p>
            </div>
          </div>
          <div className="tableWrap">
            <table>
              <thead>
                <tr><th>Keyword</th><th>Position</th><th>Movement</th><th>Monthly volume</th><th>Volume chart</th><th>Difficulty</th><th>Ranking page</th></tr>
              </thead>
              <tbody>
                {sampleKeywords.map((keyword) => {
                  const movement = keyword.previous - keyword.position;
                  return (
                    <tr key={keyword.id}>
                      <td><strong>{keyword.term}</strong></td>
                      <td>{keyword.position}</td>
                      <td>{movement > 0 ? "Up " + movement : movement < 0 ? "Down " + Math.abs(movement) : "No change"}</td>
                      <td>{keyword.volume.toLocaleString()}</td>
                      <td><div className="miniBar"><span style={{ width: (keyword.volume / maxVolume) * 100 + "%" }} /></div></td>
                      <td>{keyword.difficulty} of 100</td>
                      <td>{keyword.page}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <h2>Add a page to audit</h2>
          <p className="muted">Add your own page details. The score shown is a sample estimate based on word count, and your list stays saved in this browser.</p>
          <form onSubmit={addPage} noValidate>
            <label>Site name<input value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} placeholder="Example: My Sample Site" /></label>
            <label>Page path<input value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} placeholder="Example: /services" /></label>
            <label>Page title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Example: Services and Pricing" /></label>
            <label>Word count<input type="number" min="0" value={form.words} onChange={(e) => setForm({ ...form, words: e.target.value })} placeholder="Example: 1200" /></label>
            {errors.length > 0 ? (
              <div className="errors" role="alert">
                <strong>Please fix these points:</strong>
                <ol>{errors.map((error) => <li key={error}>{error}</li>)}</ol>
              </div>
            ) : null}
            <button className="primary" type="submit">Add page and estimate score</button>
          </form>
        </section>
      </main>

      <footer>
        <p>Built by Ibrahim Khalil Ullah as an honest portfolio project. All sites, pages, scores, and keywords on this page are sample data created for demonstration.</p>
      </footer>
    </div>
  );
}
