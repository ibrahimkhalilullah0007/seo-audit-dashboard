export const journeyAudience =
  "For a marketer or site owner who wants to see site health clearly and choose the next fix with confidence.";

export const journeySteps = [
  {
    title: "Start with the health gauge",
    text: "Read the overall health score beside category gauges for Technical, Content, Links and Performance. Select a gauge or a severity chip to filter the issue list.",
  },
  {
    title: "Check the key numbers",
    text: "Review pages audited, open issues, keywords in the top ten, average position and slow pages. The score history chart shows how the sample score has moved month by month.",
  },
  {
    title: "Find the fix that matters first",
    text: "Issues are grouped by severity. Search them, filter by severity or category, and sort by severity, pages affected or quickest fix.",
  },
  {
    title: "Open the issue detail",
    text: "Select an issue to read a plain language explanation, the recommended fix, the effort level and the exact pages affected with their scores.",
  },
  {
    title: "Review keywords and pages, then export",
    text: "Check keyword positions with twelve week trends and page level scores, word counts and load times. Export the filtered issues to CSV and share it as a fix list.",
  },
];

export function HowItWorks() {
  return (
    <section className="panel journeyPanel" aria-label="How it works">
      <div className="journeyHead">
        <p className="labLabel">How it works</p>
        <h2>From health score to fix list</h2>
        <p className="journeyAudience">{journeyAudience}</p>
      </div>
      <ol className="journeySteps">
        {journeySteps.map((step, index) => (
          <li key={step.title} className="journeyStep">
            <span className="journeyNumber" aria-hidden="true">
              {index + 1}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="journeyNote">
        This demo reads a sample audit. Every score is computed in code from that sample data, and no real website was
        crawled for this page.
      </p>
    </section>
  );
}
