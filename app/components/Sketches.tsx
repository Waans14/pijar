export default function Sketches() {
  return (
    <svg
      className="definitions"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id="wobble" x="-5%" y="-8%" width="110%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".031 .046"
            numOctaves="2"
            seed="25"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="2.9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <symbol id="bulb" viewBox="0 0 70 74">
          <g
            stroke="#171716"
            strokeWidth="3.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M6 36 1 38m8-17-6-3M21 10l-4-6M35 8l1-6m13 10 5-7m4 17 8-3m-3 15 5 2"
              fill="none"
            />
            <g transform="rotate(-9 35 38)">
              <path
                fill="#ffcf24"
                d="M23 56c0-8-10-10-10-24C12 5 58 4 56 35c-.5 12-11 14-12 22z"
              />
              <path
                fill="#fffefa"
                d="M23 53c7 1 13 2 21 0 4 2 2 5-1 6 4 1 3 6-3 6l-2 4h-9l-2-4c-4 0-5-4-3-6-3-1-3-5-1-6Z"
              />
              <path
                fill="none"
                d="M25 59q9 2 18 0M27 65q6 1 13 0M28 40q5 8 13-1"
              />
              <path d="M27 28v4m15-4v4" strokeWidth="4.8" />
              <path d="M19 31q1-8 9-11" stroke="#fff8d8" fill="none" />
            </g>
          </g>
        </symbol>
        <symbol id="arrow" viewBox="0 0 33 22">
          <path
            d="M2 12c8-1 21-1 28-1m-9-9c2 4 8 7 10 9l-10 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
        <symbol id="up" viewBox="0 0 24 24">
          <path
            d="M4 20 20 4 8 5m12-1-.5 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
        <symbol id="play" viewBox="0 0 40 40">
          <path
            d="M21 3C10 2 3 9 3 20s7 17 17 17c11 0 17-8 17-18C37 9 28 2 18 3"
            fill="#fffdf7"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M16 12q-1 8 0 16l12-8-12-8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="currentColor"
          />
        </symbol>
        <symbol id="lock" viewBox="0 0 24 27">
          <g
            stroke="currentColor"
            strokeWidth="2.35"
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M6 11C4-1 19-2 18 10" />
            <path d="M3 11q9-1 18-1l1 14-19 1-1-14Z" fill="#b9e9cb" />
            <path d="M12 16v4" strokeWidth="3" />
          </g>
        </symbol>
        <symbol id="chat-symbol" viewBox="0 0 46 42">
          <path
            d="M10 31C-1 25 0 8 13 5c15-5 30 0 30 13s-14 18-24 16L8 40Z"
            fill="#78d99b"
            stroke="#181917"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 20v0m9-1v0m9-1v0"
            stroke="#181917"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="stars" viewBox="0 0 50 46">
          <path
            d="M19 7Q22 22 35 24 21 27 19 43 16 27 3 25 17 21 19 7ZM38 2Q40 10 47 12 40 13 38 21 36 13 29 12 36 10 38 2Z"
            fill="#ffd330"
            stroke="#171817"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </symbol>
        <symbol id="copy" viewBox="0 0 26 26">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 18H3L2 3l14-1 1 4" />
            <path d="M9 8l14-1v16L9 24 8 9Z" />
          </g>
        </symbol>
        <symbol id="tick" viewBox="0 0 28 28">
          <path
            d="M14 2C6 2 2 7 2 14s5 12 12 12 12-5 12-12C26 6 21 2 13 2"
            fill="#a2e5b1"
            stroke="#151714"
            strokeWidth="2.2"
          />
          <path
            d="m8 14 4 4 8-9"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="book" viewBox="0 0 48 47">
          <path
            d="m7 7 32-3 2 37-33 2Z"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="#fff"
          />
          <path
            d="M4 14h9M4 23h9M4 33h9m8-18 12-1m-12 9 12-1m-12 9 9-1"
            stroke="currentColor"
            strokeWidth="2.7"
            fill="none"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="mark" viewBox="0 0 420 25" preserveAspectRatio="none">
          <path
            d="M4 12Q142 -2 415 8L408 16Q242 9 1 23L11 16Z"
            fill="currentColor"
          />
          <path
            d="M18 24Q215 9 416 17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="rays" viewBox="0 0 42 42">
          <path
            d="M4 22C3 17 4 9 5 4M15 26q3-7 11-16M22 36l15-6"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="clip" viewBox="0 0 24 24">
          <path
            d="m9 14 7-7m-2-4L4 13c-6 8 3 13 8 8l9-10C27 3 16-1 12 4L4 13m5-1c-4 5 .5 7 3 4l5-5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </symbol>
      </defs>
    </svg>
  );
}
