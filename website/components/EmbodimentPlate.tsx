import { useId } from 'react'
import './EmbodimentPlate.css'

const ink = '#302e27'
const ivory = '#f2e8ce'
const steel = '#52615e'
const oxide = '#a04e36'
const center = { x: 300, y: 246 }

function graduations(radius: number, count: number, long: number, short: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * 2 * Math.PI / count
    const length = i % 5 === 0 ? long : short
    const point = (r: number) => [
      (center.x + r * Math.sin(angle)).toFixed(2),
      (center.y - r * Math.cos(angle)).toFixed(2),
    ].join(' ')
    return `M${point(radius - length)} L${point(radius)}`
  }).join(' ')
}

const rimDivisions = graduations(214, 240, 6, 2.8)
const fieldDivisions = graduations(188, 100, 4, 1.8)

function Bearing({ x, y, r, tilt = 0 }: { x: number, y: number, r: number, tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${r / 20})`} stroke={ink}>
      <ellipse rx="20" ry="19" fill={steel} strokeWidth="1.6" />
      <ellipse cx="-1.4" cy="-1.2" rx="17" ry="15.9" fill="#a1a596" strokeWidth="1" />
      <ellipse cx="-2" cy="-1.7" rx="13.4" ry="12.8" fill="#ded8be" strokeWidth=".9" />
      <path d="M-12 2 A11 11 0 0 1 4 -11 M1 10 A10 10 0 0 0 8 4" fill="none" opacity=".63" />
      <ellipse cx="-2" cy="-2" rx="7.6" ry="7.1" fill="#777f71" strokeWidth=".9" />
      <path d="m-4.6 -4.8 4.6 -.4 2.3 3.2 -1.9 3.6 -4.2 .3 -2.1 -3.3 Z" fill={ink} strokeWidth=".7" />
      {[-44, 61, 155].map(a => (
        <g key={a} transform={`rotate(${a}) translate(0 -14.1)`} fill={ink} stroke="none">
          <circle r="1.2" /><path d="m-.47 .6 .92-1.18" stroke={ivory} strokeWidth=".42" />
        </g>
      ))}
    </g>
  )
}

function Arm({ paint }: { paint: (name: string) => string }) {
  return (
    <g stroke={ink} strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      {/* Cast foot, mounting flange, and turntable. */}
      <path d="M182 346 Q181 340 191 335 Q223 319 264 326 Q281 330 294 339 L293 346 Q292 353 277 356 Q230 368 193 355 Q183 351 182 346Z" fill="#858a7c" />
      <path d="M183 342 Q183 337 197 331 Q232 318 265 327 Q281 329 293 340 Q262 355 225 354 Q199 352 183 346Z" fill={paint('enamel')} />
      <path d="M182 346 Q228 366 293 345 M190 351 Q234 367 280 353" fill="none" strokeWidth=".68" />
      <path d="M198 336 Q223 329 275 335 L272 344 Q233 353 199 344Z" fill={paint('collar')} />
      <path d="M201 334 Q208 325 209 302 L254 296 Q255 319 269 331 L274 336 Q241 347 197 340Z" fill={paint('enamel')} />
      <path d="M246 309 L254 299 Q256 321 268 332 L273 336 Q262 341 253 341 Q247 335 244 327Z" fill={paint('hatch')} strokeWidth=".7" />
      <path d="M205 330 Q223 337 263 330 M200 338 Q228 346 273 336 M207 319 Q215 322 222 322" fill="none" strokeWidth=".9" />
      {[[193, 340], [282, 340], [222, 350]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`} strokeWidth=".7">
          <ellipse rx="3.5" ry="1.5" fill="#51564e" /><path d="M-1.8 .1h3" stroke="#ece2c5" />
        </g>
      ))}
      {/* A flexible loom tracks the back of the shoulder and emerges at the wrist. */}
      <path d="M213 303 C194 290 204 268 209 250 C213 232 204 215 217 191 C228 172 237 169 248 169" fill="none" strokeWidth="6" />
      <path d="M213 302 C195 289 205 269 210 250 C214 231 205 215 218 192 C227 175 239 168 248 169" fill="none" stroke="#a9a997" strokeWidth="2.4" strokeDasharray=".7 3.1" />
      {/* Upright casting. Its inset and relief lines follow the change in section. */}
      <path d="M208 292 Q204 278 211 258 L230 205 Q231 195 230 185 Q227 169 239 158 Q251 148 266 154 Q281 161 279 175 Q278 189 265 195 Q253 199 250 212 L243 262 Q242 273 252 283 Q261 293 255 306 Q248 318 232 319 L220 316 Q211 308 208 292Z" fill={paint('enamel')} />
      <path d="M212 282 Q210 275 217 255 L236 202 Q239 192 235 183 Q231 169 245 160" fill="none" stroke="#fff7de" strokeWidth="3.2" />
      <path d="M220 271 Q215 281 217 286 Q225 292 247 276 Q240 271 241 259 L248 211 Q250 196 257 192 L250 186 Q244 193 241 207Z" fill="#a8ae9e" strokeWidth=".95" />
      <path d="M225 269 Q220 275 220 279 L236 272 Q234 265 237 252 L245 210 Q245 203 249 196" fill="none" strokeWidth=".85" />
      <path d="M242 255 L249 211 Q251 200 261 195 L254 199 Q249 206 247 218Z" fill={paint('hatch')} stroke="none" />
      <path d="M209 287 Q211 272 222 266 Q232 260 243 267 Q255 273 259 286 L258 302 Q254 312 242 317 Q223 320 213 308Z" fill={paint('collar')} />
      <path d="M211 284 Q216 270 230 267 M215 306 Q229 321 248 310" fill="none" stroke="#c4c3a8" strokeWidth=".8" />
      <Bearing x={230} y={291} r={18} tilt={-12} />
      {/* Elbow motor behind the long forearm shell. */}
      <path d="M237 159 Q246 147 259 148 L272 151 Q280 154 283 165 L282 179 Q278 190 270 194 L256 193 Q244 191 240 182Z" fill={paint('collar')} />
      <path d="M264 152 Q275 154 278 164 M267 190 Q278 186 280 176" fill="none" stroke="#dbd6ba" strokeWidth="1" />
      <path d="M251 153 Q260 145 271 142 L318 127 Q331 122 344 123 Q358 123 368 132 Q375 142 368 155 Q363 165 349 166 Q339 168 325 162 Q311 157 302 160 L276 176 Q270 183 257 182 Q246 180 245 169 Q243 159 251 153Z" fill={paint('enamel')} />
      <path d="M249 161 Q252 154 265 149 L319 132 Q333 126 347 128 Q357 129 362 134" fill="none" stroke="#fff6d9" strokeWidth="3" />
      <path d="M264 170 Q275 162 291 156 L326 143 Q337 140 349 144 L357 152 Q341 157 328 154 Q311 149 301 155 L276 171Z" fill={paint('hatch')} strokeWidth=".88" />
      <path d="M271 164 Q302 148 324 141 Q338 137 347 140 M247 173 Q251 179 259 179 M319 135 L330 132" fill="none" strokeWidth=".82" />
      <Bearing x={252} y={169} r={14.2} tilt={-17} />
      <path d="M348 152 Q343 167 354 178 L377 200 Q384 207 392 203 L398 194 Q398 186 392 181 L376 162 Q366 145 358 144Z" fill={paint('collar')} />
      <path d="M359 163 Q354 171 358 174 L381 196 Q386 200 391 197 M362 164 L385 191" fill="none" stroke="#c6c5aa" strokeWidth="1" />
      <path d="M349 133 Q359 130 365 134 Q371 138 376 148 L391 170 Q397 179 395 186 L387 194 Q379 198 373 191 L353 174 Q346 167 343 159 Q339 144 349 133Z" fill={paint('enamel')} />
      <path d="M363 139 Q373 155 389 174 Q394 182 389 186 Q384 189 377 183 L359 167" fill="none" strokeWidth=".82" />
      <path d="M368 161 L386 178 L390 184 L387 187 Q383 190 375 181 L363 170Z" fill={paint('hatch')} stroke="none" />
      <Bearing x={353} y={147} r={13.5} tilt={28} />
      <path d="M388 177 Q402 175 407 187 Q412 198 406 207 L395 212 Q387 214 381 205 Q376 195 379 187Z" fill={paint('collar')} />
      <path d="M390 181 Q402 180 405 190 Q409 199 402 206 M397 207 L401 205" fill="none" stroke={ivory} strokeWidth=".8" />
      <Bearing x={390} y={193} r={9} tilt={20} />
      {/* Wrist, parallel jaws and their contact surfaces. */}
      <path d="M387 204 Q398 208 406 201 L406 212 L402 218 Q396 221 388 217 L384 212Z" fill={paint('enamel')} />
      <path d="M386 213 Q396 218 405 212 M387 216 Q397 221 404 215" fill="none" strokeWidth="1" />
      <path d="M383 216 L402 215 L410 220 L408 230 L381 231 L377 227Z" fill={paint('collar')} />
      <path d="M381 219 L400 218 L405 221 L383 223Z" fill="#c3c4ad" strokeWidth=".7" />
      <path d="M381 228 L388 229 L385 237 L378 242 L379 256 L375 256 L373 239 L379 234Z" fill={paint('enamel')} />
      <path d="M402 228 L408 227 L410 234 L415 240 L414 254 L410 255 L409 242 L401 236Z" fill={paint('enamel')} />
      <path d="m377 247 1 8 m34-11 .2 10" strokeWidth="2" />
      <g strokeWidth="1.35">
        <path d="m378 245 14-7 17 7-15 8Z" fill="#ce9068" />
        <path d="m378 245 16 8v18l-16-8Z" fill={oxide} />
        <path d="m394 253 15-8v18l-15 8Z" fill="#743e30" />
        <path d="m394 253 15-8v18l-15 8Z" fill={paint('cube-lines')} stroke="none" />
        <path d="m381 247 12 6 m-12 5v4l10 4" fill="none" stroke="#e9ac7e" strokeWidth=".8" />
      </g>
    </g>
  )
}

export default function EmbodimentPlate({ label, className = '' }: { label?: string, className?: string }) {
  const prefix = useId()
  const id = (name: string) => `${prefix}-${name}`
  const paint = (name: string) => `url(#${id(name)})`

  return (
    <svg viewBox="0 0 600 496" width="600" height="496" className={`embodiment-plate ${className}`}
      xmlns="http://www.w3.org/2000/svg" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <defs>
        <radialGradient id={id('field')} cx=".44" cy=".33" r=".75">
          <stop stopColor="#f9f0d9" /><stop offset=".65" stopColor="#e8dfc4" />
          <stop offset=".85" stopColor="#d2c7a8" /><stop offset="1" stopColor="#b2a27d" />
        </radialGradient>
        <linearGradient id={id('edge')} x1=".16" y1="0" x2=".82" y2="1">
          <stop stopColor="#797566" /><stop offset=".18" stopColor="#303631" /><stop offset=".47" stopColor="#242823" />
          <stop offset=".74" stopColor="#6c6757" /><stop offset="1" stopColor="#343630" />
        </linearGradient>
        <linearGradient id={id('collar')} x1="0" y1=".2" x2=".82" y2=".9">
          <stop stopColor="#71817b" /><stop offset=".32" stopColor="#3c4b49" />
          <stop offset=".65" stopColor="#687772" /><stop offset="1" stopColor="#29332f" />
        </linearGradient>
        <linearGradient id={id('enamel')} x1=".08" y1=".05" x2=".85" y2=".95">
          <stop stopColor="#f7efd5" /><stop offset=".45" stopColor="#e1dec5" />
          <stop offset=".77" stopColor="#acb2a1" /><stop offset="1" stopColor="#ced0ba" />
        </linearGradient>
        <pattern id={id('hatch')} patternUnits="userSpaceOnUse" width="3.3" height="3.3" patternTransform="rotate(34)">
          <rect width="3.3" height="3.3" fill="#a3aa99" />
          <path d="M.6 0v3.3" stroke="#4d5b53" strokeWidth=".7" />
        </pattern>
        <pattern id={id('cube-lines')} patternUnits="userSpaceOnUse" width="3.3" height="3.3" patternTransform="rotate(62)">
          <path d="M1 0v3.3" stroke="#e9ac7e" strokeWidth=".55" />
        </pattern>
        <pattern id={id('ground-lines')} patternUnits="userSpaceOnUse" width="4.6" height="4.6" patternTransform="rotate(84)">
          <path d="M1 0v4.6" stroke="#49493a" strokeWidth=".8" />
        </pattern>
        <pattern id={id('tooth')} width="62" height="46" patternUnits="userSpaceOnUse">
          <path d="M1 4h.7m6 19h1m2 11h.5m5-24h.65m5 29h.55m4-20h.85m1 9h.55m3-25h.8m4 36h.8m2-17h.5m4-16h.75m3 25h.7m5 8h.55m1-22h.6m5-12h.6m2 22h.7" stroke="#382e20" strokeWidth="1.05" strokeLinecap="round" opacity=".44" />
          <path d="M2 17h1m8-13h1m5 23h.8m8 16h1m4-31h1m8 11h.7m5 12h.9m10-28h1m2 33h.9" stroke="#fff9e4" strokeWidth="1.2" strokeLinecap="round" opacity=".8" />
        </pattern>
        <clipPath id={id('opening')}><circle cx="300" cy="246" r="195" /></clipPath>
      </defs>

      <g fill="none" stroke="#776c55" strokeWidth=".8">
        <circle cx="300" cy="246" r="224" opacity=".58" />
        <path d="M300 10v18m0 437v18M63 246h20m434 0h20" opacity=".7" />
        <path d="M114 87l10 9m353 306 10 9m0-322-10 9M124 401l-10 9" opacity=".48" />
      </g>
      <circle cx="301.5" cy="249" r="219" fill="#695f4a" opacity=".22" />
      <circle cx="300" cy="246" r="219" fill={paint('edge')} stroke="#34372e" strokeWidth="1.5" />
      <g fill="none">
        <circle cx="300" cy="246" r="216.4" stroke="#cebd92" strokeWidth=".8" />
        <circle cx="300" cy="246" r="205" stroke="#bbad8c" strokeWidth="1" />
        <circle cx="300" cy="246" r="202.7" stroke="#151b18" strokeWidth="2" />
        <circle cx="299.6" cy="245.6" r="199.3" stroke="#b4875d" strokeWidth="1.8" />
        <circle cx="300.9" cy="246.8" r="196.9" stroke="#758587" strokeWidth="1.6" />
        <path d={rimDivisions} className="embodiment-plate__bezel" stroke="#d9c8a1" strokeWidth="1.05" opacity=".79" />
      </g>
      <circle cx="300" cy="246" r="195" fill={paint('field')} />
      <g clipPath={paint('opening')}>
        {/* A compass arc records the available workspace. */}
        <g fill="none" strokeWidth=".82">
          <path d="M108 296H491 M230 55V404" stroke="#8d876e" opacity=".4" strokeDasharray="3 6" />
          <path d="M392 322V186" stroke={oxide} strokeDasharray="3 4.3" opacity=".62" />
          <path d="M125 241A128 128 0 0 1 358 271" stroke={steel} opacity=".46" strokeDasharray="5 3 1 4" />
          <path d="M128 204A155 155 0 0 1 385 267" stroke={oxide} opacity=".42" />
          <path d="M177 134A171 171 0 0 1 402 235" stroke={oxide} strokeDasharray="2 4" opacity=".72" />
          <path d="M163 331 188 319m212-177 19-14" stroke={steel} opacity=".47" />
          <circle cx="300" cy="246" r="177.5" stroke="#8b7d60" opacity=".39" />
          <path d={fieldDivisions} stroke="#857454" opacity=".69" />
        </g>
        <g stroke="#79785f" strokeWidth=".75" fill="none">
          <path d="M110 355 337 309l145 31 M131 374l229-47 108 23 M151 387l232-50 M167 404l233-51" opacity=".35" />
          <path d="M139 342l226 59 M180 334l221 57 M222 325l221 56 M267 316l223 57" opacity=".28" />
        </g>
        <path d="M170 354 Q202 342 249 346 Q282 346 303 341 L374 327 Q390 324 402 329 Q360 343 285 357 Q215 370 170 357Z" fill={paint('ground-lines')} opacity=".64" />
        <g stroke={oxide} strokeWidth=".85" fill="none" opacity=".7">
          <path d="m378 326 15-7 16 6-15 7Z m0 0v5l16 7 15-7v-6m-15 7v6" strokeDasharray="2.5 2.7" />
          <path d="M427 322v-42m-3 5 3-5 3 5m-8 37h10" />
        </g>
        <Arm paint={paint} />
        <circle cx="300" cy="246" r="195" fill={paint('tooth')} opacity=".64" />
        <circle cx="300" cy="246" r="194" stroke="#655c44" strokeWidth="2.3" opacity=".4" fill="none" />
      </g>
      <g fill="none" stroke="#ddc7a1" opacity=".76">
        {[24, 114, 204, 294].map(angle => (
          <g key={angle} transform={`rotate(${angle} 300 246)`}>
            <circle cx="300" cy="38.3" r="2.45" fill="#514f40" strokeWidth=".65" />
            <path d="m298.8 39.5 2.4-2.4" strokeWidth=".75" />
          </g>
        ))}
      </g>
      <path d="M295.4 27.7l4.6 7.7 4.6-7.7Z" fill="#bc6a4b" stroke="#2e342c" strokeWidth="1" />
    </svg>
  )
}
