export function OpenStudyBook() {
  return (
    <svg className="open-study-book" viewBox="0 0 360 180" aria-hidden="true">
      <defs>
        <radialGradient id="book-spotlight">
          <stop stopColor="#c88d50" stopOpacity=".32" />
          <stop offset="1" stopColor="#c88d50" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="book-focus-light">
          <stop stopColor="#efd49a" stopOpacity=".48" />
          <stop offset=".52" stopColor="#68b88b" stopOpacity=".24" />
          <stop offset="1" stopColor="#409a72" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="book-left-page" x1="0" x2="1" y1=".25" y2=".65">
          <stop stopColor="#43362e" />
          <stop offset=".54" stopColor="#343133" />
          <stop offset=".89" stopColor="#252428" />
          <stop offset="1" stopColor="#161517" />
        </linearGradient>
        <linearGradient id="book-right-page" x1="0" x2="1" y1=".63" y2=".29">
          <stop stopColor="#1b1a1d" />
          <stop offset=".18" stopColor="#383437" />
          <stop offset=".7" stopColor="#3c3533" />
          <stop offset="1" stopColor="#4c3c31" />
        </linearGradient>
        <linearGradient id="book-page-edge" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#b98f68" stopOpacity=".77" />
          <stop offset="1" stopColor="#a57b57" stopOpacity=".17" />
        </linearGradient>
        <linearGradient id="book-text" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#f0d4aa" stopOpacity=".47" />
          <stop offset="1" stopColor="#e0bd9a" stopOpacity=".14" />
        </linearGradient>
      </defs>

      <ellipse cx="180" cy="123" rx="178" ry="55" fill="url(#book-spotlight)" />
      <ellipse className="book-focus-light" cx="180" cy="100" rx="177" ry="80" fill="url(#book-focus-light)" />
      <ellipse cx="180" cy="150" rx="126" ry="15" fill="#080809" opacity=".6" />

      <path d="M42 41Q113 21 180 51Q251 21 318 41L347 144Q275 133 186 160H174Q91 133 13 144Z"
        fill="#17171a" stroke="#a57850" strokeOpacity=".5" />
      <path d="M48 37Q114 20 180 48Q246 20 312 37L340 140Q270 129 180 154Q88 129 20 140Z"
        fill="#3c3028" stroke="#b18b62" strokeOpacity=".4" />
      <path d="M24 134Q99 124 180 150Q264 124 336 134M22 138Q99 128 180 154Q265 128 338 138"
        fill="none" stroke="#d2a37a" strokeOpacity=".28" />

      <g className="book-pages" stroke="url(#book-page-edge)" strokeWidth="1.05">
        <path d="M51 32Q117 10 180 47V150Q104 118 25 132Z" fill="url(#book-left-page)" />
        <path d="M180 47Q241 10 309 32L335 132Q256 118 180 150Z" fill="url(#book-right-page)" />
      </g>
      <path d="M180 47V150" stroke="#0b0b0e" strokeWidth="1.8" opacity=".8" />

      <g fill="none" stroke="url(#book-text)" strokeLinecap="round">
        <path d="M66 50Q105 41 145 53M61 62Q107 52 159 67" strokeWidth="2" />
        <path d="M58 72Q112 63 164 80M55 81Q110 72 164 90M51 90Q99 83 145 96M46 106Q106 99 164 119M43 115Q100 109 148 123" />
        <path d="M198 65Q245 46 294 53M198 74Q249 58 297 63M198 83Q231 72 269 72" />
        <path d="M248 82Q276 76 304 82L312 112Q280 108 249 118Z" opacity=".72" />
        <path d="M252 106L264 95L274 101L285 91L299 97" stroke="#d6bc90" opacity=".46" />
        <path d="M198 100Q215 93 237 91M198 111Q216 104 238 102M198 122Q213 117 229 114" />
      </g>
      <path d="M51 32Q114 12 180 47Q245 11 309 32" fill="none" stroke="#efc695" strokeOpacity=".35" />
    </svg>
  );
}
