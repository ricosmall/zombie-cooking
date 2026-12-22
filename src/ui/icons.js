export const stamp = `<svg class="logo" viewBox="0 0 58 58" fill="none" stroke="#ffb544" stroke-width="3.6"><path d="M7 29Q4 12 25 16Q47 11 50 28Q52 48 29 51Q11 51 7 29Z"/><path d="M13 8L25 14L29 3L32 13L45 7M14 23L25 29M43 23L32 29M19 40L24 35L29 41L34 35L39 39"/></svg>`
const icons = [
  `<path d="M18 33Q31 -9 46 33" fill="none" stroke="#f8cc71" stroke-width="5"/><path fill="#bc6929" d="M6 26H58L51 55H14Z"/><path d="M8 29H56M12 39H52M14 49H50M21 30L24 52M42 30L39 52" fill="none" stroke="#ffc468" stroke-width="4"/>`,
  `<path d="M27 28H39L34 61H29Z" fill="#b26c34"/><path d="M36 1Q41 17 49 23Q52 40 31 41Q9 38 19 17L25 24Z" fill="#fd5f29"/><path fill="#ffdb6e" d="M35 15Q51 39 32 38Q18 37 35 15"/>`,
  `<g transform="rotate(37 32 32)"><rect fill="#d59443" x="28" y="16" width="9" height="45"/><rect x="9" y="8" width="46" height="25" fill="#727d8a" rx="3"/><ellipse cx="32" cy="20" rx="16" ry="15" fill="#ffba4e"/><path d="M25 13h5v5h-5M34 22h5v5h-5" fill="#9d4c18"/></g>`,
  `<path d="M7 52L27 32L35 40L15 60" fill="#d28235"/><path d="M23 32L54 3L60 11L36 45Z" fill="#c6e0e9"/><path d="M34 32L53 12" stroke="#41566b" stroke-width="5"/>`,
  `<path d="M6 58L43 21" stroke="#b9824a" stroke-width="6"/><path d="M29 20L42 6M34 27L57 4M41 32L56 17" stroke="#ffcc49" stroke-width="6"/><path d="M22 22L42 41L49 26L35 13Z" fill="#f54a25"/>`,
  `<path d="M7 25H57V56H7Z" fill="#81944b"/><path d="M8 35H56V44H8Z" fill="#b77b30"/><path d="M14 24L20 9M31 23L37 7M48 22L53 8" stroke="#949a9a" stroke-width="6"/><g fill="#ffb644"><circle cx="15" cy="24" r="8"/><circle cx="32" cy="24" r="8"/><circle cx="49" cy="24" r="8"/></g>`,
  `<g transform="rotate(-34 32 32)"><path fill="#a96122" d="M10 29H26V52H10Z"/><path fill="#8797a8" d="M3 17H57V40H3Z"/><path fill="#ffc043" d="M20 15H26V41H20ZM34 15H40V41H34ZM49 11H62V45H49Z"/><circle cx="13" cy="26" r="8" fill="#ffac30"/></g>`,
  `<g transform="rotate(-31 32 32)"><rect x="13" y="14" width="19" height="41" rx="4" fill="#346671"/><rect x="6" y="17" width="49" height="24" rx="8" fill="#6adbee"/><path stroke="white" stroke-width="4" d="M19 29h18m-9-9v18M44 17v24"/></g>`,
  `<path d="M12 56L35 33" stroke="#d1974f" stroke-width="9"/><circle cx="40" cy="23" r="18" fill="#7341a3" stroke="#efae4f" stroke-width="4"/><path d="M42 5L29 26h10l-6 16 18-24H40Z" fill="#f9e7ff"/>`,
  `<circle cx="32" cy="32" r="26" fill="#9c5226" stroke="#fdc25c" stroke-width="4"/><circle cx="32" cy="32" r="19" fill="#f3a136" stroke="#473235" stroke-width="4"/><path fill="#78421e" d="M32 18l12 12-12 17-12-17Z"/>`,
  `<path d="M25 25L20 54Q32 63 44 54L39 25Z" fill="#ffdfb7"/><path d="M6 34Q8 5 32 5Q56 5 58 34Q50 42 6 34" fill="#ed7033"/><g fill="#ffe6ad"><circle cx="22" cy="21" r="5"/><circle cx="37" cy="13" r="4"/><circle cx="45" cy="25" r="4"/></g>`,
  `<path fill="#80bf43" d="M32 57Q-5 22 11 15Q17 9 24 21Q32 -16 43 18Q75 6 32 57"/><path fill="#ddf394" d="M26 56L15 23L30 42L34 22L37 43L50 24L37 57Z"/>`,
  `<path d="M31 58Q-8 35 12 15Q22 8 32 20Q42 8 52 15Q72 35 31 58" fill="#f54b33"/><path d="M18 5L31 12L46 4L36 17L49 23L29 21L15 25L23 14Z" fill="#75bb34"/><ellipse cx="17" cy="29" rx="4" ry="7" fill="#ffab77"/>`,
  `<path d="M36 12Q49 13 51 27L6 60Z" fill="#ff882b"/><path fill="#85c63c" d="M40 15L38 1L48 9L59 2L54 14L64 14L50 24Z"/>`,
  `<path d="M44 10Q66 51 24 56Q-5 55 13 33Q26 31 33 13Z" fill="#aa71db"/><path fill="#86bb40" d="M31 18L41 4L53 3L45 11L55 21L42 17L37 24Z"/>`,
  `<ellipse cx="32" cy="35" rx="29" ry="22" fill="#f29924"/><ellipse cx="32" cy="35" rx="15" ry="24" fill="#ffd453"/><path d="M27 16L22 5L33 3L38 16Z" fill="#80a53b"/>`,
]
export const icon = (i) => `<svg aria-hidden="true" class="icon" viewBox="0 0 64 64">${icons[i]}</svg>`
