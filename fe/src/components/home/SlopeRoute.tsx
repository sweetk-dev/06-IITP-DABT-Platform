/** 계단 대신 완만한 길로 돌아가는 모습. 위 설명을 돕는 그림이라 화면낭독기에는 읽히지 않는다. */
export function SlopeRoute() {
  return (
    <svg className="slope" aria-hidden="true" viewBox="0 0 560 150">
      <path d="M0 126H250V108H274V90H298V72H322V54H560" fill="none" stroke="#7b8492" strokeWidth="2" strokeDasharray="3 6" />
      <path d="M0 126H120L440 54H560" fill="none" stroke="#1f62ec" strokeWidth="7" strokeLinejoin="round" />
      <circle cx="28" cy="126" r="11" fill="#fff" stroke="#14171c" strokeWidth="5" />
      <path d="M536 54V8h-34l8 11-8 11h34" fill="#ffc000" stroke="#14171c" strokeWidth="4" strokeLinejoin="round" />
      <text x="342" y="116">계단</text>
      <text x="282" y="60" textAnchor="end" className="on">완만한 길</text>
    </svg>
  );
}
