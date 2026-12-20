export default function Robot() {
  return (
    <svg
      viewBox='0 0 424 286'
      role='img'
      aria-label='四足机器人伸出机械臂，准备抓取高台上的小瓶子'
    >
      <defs>
        <pattern
          id='lx-dots'
          width='13'
          height='13'
          patternUnits='userSpaceOnUse'
        >
          <circle cx='1' cy='1' r='.82' fill='var(--mid)' opacity='.34' />
        </pattern>
        <pattern
          id='lx-slat'
          width='6'
          height='6'
          patternUnits='userSpaceOnUse'
          patternTransform='rotate(32)'
        >
          <path
            d='M0 0V6'
            stroke='var(--machine)'
            strokeWidth='1.2'
            opacity='.52'
          />
        </pattern>
        <g id='lx-joint'>
          <circle
            r='10'
            fill='var(--metal)'
            stroke='var(--machine)'
            strokeWidth='3'
          />
          <circle r='5.2' fill='var(--machine)' />
          <circle r='2.1' fill='var(--sun)' />
        </g>
        <g id='lx-leg' strokeLinejoin='round'>
          <path
            d='M-8 0L-28 43L-24 51L0 88H5L-10 49L10 4Z'
            fill='var(--metal)'
            stroke='var(--machine)'
            strokeWidth='3'
          />
          <path
            d='M-4 4L-20 42M-19 46L1 86'
            stroke='var(--machine)'
            strokeWidth='5'
          />
          <circle
            cx='-20'
            cy='45'
            r='7'
            stroke='var(--machine)'
            strokeWidth='2'
            fill='var(--metal)'
          />
          <path d='M0 85l8 2 4 7H-6l2-6Z' fill='var(--machine)' />
          <use href='#lx-joint' />
        </g>
      </defs>
      <rect x='7' y='4' width='412' height='270' fill='url(#lx-dots)' />
      <circle cx='215' cy='129' r='103' fill='var(--sun)' opacity='.86' />
      <path
        d='M5 191L52 140 77 157 129 103 210 191 270 149 290 168 321 135 420 213V252H5Z'
        fill='var(--wash)'
      />
      <path
        d='M7 193L52 140 77 157 129 103 210 191 270 149 290 168 321 135 416 209M6 203L54 157 79 173 132 125 207 205 276 162 296 184 325 150 416 222'
        stroke='var(--mid)'
        strokeWidth='.8'
        opacity='.44'
        fill='none'
      />
      <path
        d='M4 252H421M66 259H219M138 265H277'
        stroke='var(--machine)'
        strokeWidth='1.3'
        opacity='.6'
      />
      <path
        d='M278 89Q312 68 345 98'
        stroke='var(--mark)'
        strokeWidth='1.6'
        strokeDasharray='4 4'
        fill='none'
      />
      <path
        d='M336 96l10 3-3-9'
        fill='none'
        stroke='var(--mark)'
        strokeWidth='2'
      />
      <g fill='var(--metal)' stroke='var(--machine)' strokeWidth='2'>
        <path d='M312 152H408V252H312Z' />
        <path d='M305 143H415V153H305Z' />
        <path d='M350 108h10v8l6 8v18h-22v-18l6-8Z' />
      </g>
      <path d='M348 103H362V110H348ZM345 126H365V140H345Z' fill='var(--sun)' />
      <path d='M312 154h95v12h-83v85h-12Z' fill='url(#lx-slat)' />
      <g opacity='.72'>
        <use href='#lx-leg' transform='translate(123 161) scale(-.86 .96)' />
        <use href='#lx-leg' transform='translate(222 161) scale(-.88 .96)' />
      </g>
      <path
        d='M71 136L87 128H220L249 137V164L212 177H87L68 163Z'
        fill='var(--machine)'
      />
      <path
        d='M68 133H207L234 142 227 161 69 160 59 148Z'
        fill='var(--metal)'
        stroke='var(--machine)'
        strokeWidth='3'
      />
      <path d='M216 137l19-9 24 5 5 23-20 10-18-7Z' fill='var(--machine)' />
      <path d='M236 135l18 3 2 11-19-2Z' fill='var(--sun)' />
      <circle cx='250' cy='143' r='3.5' fill='var(--machine)' />
      <use href='#lx-leg' transform='translate(87 158)' />
      <use href='#lx-leg' transform='translate(205 158)' />
      <path
        d='M111 141h24v10h-24ZM139 142h3v9h-3Zm6 0h3v9h-3Zm6 0h3v9h-3Z'
        fill='var(--machine)'
      />
      <path
        d='M121 132v-9h40v9M129 123v-11h23v11'
        stroke='var(--machine)'
        strokeWidth='2.5'
        fill='var(--metal)'
      />
      <g strokeLinecap='round' strokeLinejoin='round' fill='none'>
        <path
          d='M140 111L180 42 261 64 277 86'
          stroke='var(--machine)'
          strokeWidth='16'
        />
        <path
          d='M140 111L180 42 261 64 277 86'
          stroke='var(--metal)'
          strokeWidth='9'
        />
        <path
          d='M130 115Q129 60 171 41Q196 16 252 58'
          stroke='var(--machine)'
          strokeWidth='1.8'
        />
        <path
          d='M261 64L277 86M277 86l-2 16 9 6M277 86l16 4 4 9'
          stroke='var(--machine)'
          strokeWidth='4'
        />
      </g>
      <use href='#lx-joint' x='140' y='111' />
      <use href='#lx-joint' x='180' y='42' />
      <use href='#lx-joint' x='261' y='64' />
      <path d='M174 142h15v8h-15Z' fill='var(--sun)' />
      <g stroke='var(--mid)' fill='none' strokeWidth='.9'>
        <path d='M22 105V41H86M17 47L22 41 27 47M81 36l5 5-5 5' />
        <circle cx='22' cy='41' r='3' />
        <path d='M25 48L59 82' strokeDasharray='3 4' />
      </g>
    </svg>
  )
}
