// Coastline derived from Natural Earth's public-domain 1:110m country outlines.
export function RouteChart() {
  return (
    <svg className="routeChart" viewBox="0 0 465 510" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="chart-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M36 0H0V36" fill="none" stroke="#75c7ca" strokeOpacity=".18" />
        </pattern>
      </defs>
      <rect width="465" height="510" fill="url(#chart-grid)" />
      <path
        d="M333,254L322,274L308,298L287,313L282,303L270,298L286,269L277,249L247,234L248,221L268,209L273,181L272,158L260,134L261,127L248,112L226,81L214,55L224,52L239,72L261,82L269,114L289,152L290,127L303,137L307,164L329,176L348,179L364,165L378,169L372,201L363,222L342,221L334,232L337,248L333,254Z M131,380L155,361L172,342L184,316L195,307L199,286L218,270L225,285L231,300L251,285L259,301L259,316L249,332L230,359L216,373L226,391L205,391L181,405L173,428L157,465L135,481L121,491L96,490L77,478L47,476L42,463L57,436L93,400L111,394L131,380Z"
        fill="#205963"
        stroke="#55929a"
        strokeWidth="1.6"
      />
      <path
        d="M274 139 Q357 222 275 298"
        stroke="#80f0cf"
        strokeWidth="3"
        strokeDasharray="6 4"
        fill="none"
      />
      {[
        [274, 139, 'AKL'],
        [275, 298, 'WLG'],
      ].map(([x, y, code]) => (
        <g key={code}>
          <circle cx={x} cy={y} r="10" fill="#092f39" stroke="#88f3d3" strokeWidth="2" />
          <circle cx={x} cy={y} r="3.5" fill="#88f3d3" />
          <text x={Number(x) + 16} y={Number(y) + 5} fill="white" fontSize="19" fontWeight="700">
            {code}
          </text>
        </g>
      ))}
    </svg>
  );
}
