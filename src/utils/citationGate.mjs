// Made by proofs/citations/build.sh from gate.bend. Do not edit.
function word_to_u32(w) {
  let x = 0;
  for (let i = 0; w.$ === "WCon"; i++) {
    x |= Number(w.head) << i;
    w = w.tail;
  }
  return x >>> 0;
}

function u32_to_word(x) {
  let w = {$: "WNil"};
  for (let i = 31; i >= 0; i--) {
    w = {$: "WCon", head: ((x >>> i) & 1) === 1, tail: w};
  }
  return w;
}

function cmp_new(a, b) {
  return {$: a < b ? "LT" : a === b ? "EQ" : "GT"};
}

function tup_new(a, b) {
  return {$: "Tuple", fst: a, snd: b};
}

function nat_divmod(a, b) {
  return tup_new(b && Math.trunc(a / b), b ? a % b : a);
}

function nat_chk(n) {
  if (n > 281474976710655) {
    throw "bend: a Nat past the largest immediate 2^48-1";
  }
  return n;
}

function nat_in(n) {
  if (!Number.isInteger(n) || n < 0 || n > 2 ** 53) {
    throw "bend: expected a Nat host number: an integer from 0 to 2^53";
  }
  return n;
}

function f32_show(x) {
  let s = "nan";
  for (let p = 1; x === x && p <= 9 && f32_round(s) !== x; p += 1) {
    s = String(Number(x.toExponential(p - 1)));
  }
  return (Object.is(x, -0) ? "-0" : s).replace("Infinity", "inf");
}

function f32_bits(x) {
  return new Uint32Array(new Float32Array([x]).buffer)[0];
}

function f32_from_bits(u) {
  return new Float32Array(new Uint32Array([u]).buffer)[0];
}

function f32_read(s) {
  const re = /^[\t\n\v\f\r ]*[+-]?((\d+(?:\.\d*)?|\.\d+)(e[+-]?\d+)?|inf(inity)?|nan)$/i;
  return re.test(s) ? {$: "Some", value: f32_round(
    s.replace(/inf\w*/i, "Infinity"))} : {$: "None"};
}

const f32_round = function f32_round(s) {
  const d = Number(s);
  const a = Math.abs(d);
  const f = Math.fround(a);
  const g = 2 * a - Math.min(f, 2 ** 128);
  if (g === f || Math.fround(g) !== g || g === Infinity) {
    return Math.sign(d) * f;
  }
  let k = 0;
  while (a * 2 ** k % 1 !== 0) {
    k += 1;
  }
  const [, i, r, e] = /(\d*)\.?(\d*)(?:e([+-]?\d+))?$/i.exec(s);
  const n = Number(e ?? 0) - r.length;
  const x = BigInt(i + r) * 2n ** BigInt(k) * 10n ** BigInt(Math.max(n, 0));
  const y = BigInt(a * 2 ** k) * 10n ** BigInt(Math.max(-n, 0));
  return Math.sign(d) * (x === y || x > y !== g > f ? f : g);
};

const char_new = function char_new(c) {
  return c < 55296 ? String.fromCharCode(c) : c >= 57344 && c <= 1114111 ? String.fromCodePoint(c) : String.fromCharCode(56320, c >>> 22, c >>> 11 & 2047, c & 2047);
};

function char_len(s, at = 0) {
  const c = s.codePointAt(at);
  return c === 0xDC00 ? 4 : c > 0xFFFF ? 2 : 1;
}

function char_code(s) {
  return s.length < 4 ? s.codePointAt(0)
    : (s.charCodeAt(1) << 22 | s.charCodeAt(2) << 11 | s.charCodeAt(3)) >>> 0;
}

function string_contains(s, p) {
  // A match starts at a Char, not inside a packed U32 code.
  for (let at = 0; at <= s.length; at += char_len(s, at)) {
    if (s.startsWith(p, at)) {
      return true;
    }
  }
  return false;
}

function str_out(s) {
  return s.replace(/\uDC00[^]{3}/gu, "\uFFFD");
}

function str_in(s) {
  return s.replace(/\p{Cs}/gu, "\uFFFD");
}

// Array
// =====

function array_new(d, v, lgs) {
  if (d > 31 - lgs) {
    throw "bend: an array past the deepest block class 31 (depth + log2 words per cell)";
  }
  return Array(2 ** d).fill(v);
}

function array_node(a, b) {
  if (a.length !== b.length) {
    throw "bend: runtime fail-stop";
  }
  return a.concat(b);
}

function array_swap(a, i, v) {
  const old = a[i &= a.length - 1];
  a[i] = v;
  return tup_new(a, old);
}

// Run
// ===

function run_tail(f, x) {
  return {$: "$JMP", f: f.j?.f === f ? f.j : f, x};
}

function run_clo(j) {
  const f = (x) => run_loop(j(x));
  f.j = j;
  j.f = f;
  return f;
}

function run_loop(r) {
  while (r !== null && typeof r === "object" && r.$ === "$JMP") {
    r = r.f(r.x);
  }
  return r;
}

function run_lib(f, n) {
  return (...a) => a.length < n ? run_lib((...b) => f(...a, ...b), n - a.length)
    : run_loop(f(...a));
}

// Effect
// ======

const $0eff = Object.create(null);
const io_file_append = new Set();

function io_eff(k, run) {
  if (arguments.length > 2) {
    throw new Error("bend: " + k + " takes no need: an effect that waits parks itself");
  }
  if (k in $0eff) {
    throw new Error("bend: two effects register " + k);
  }
  $0eff[k] = run;
}
// Program
// =======

function $start() {
  return {$: "Gate", "open": false, "got": 0, "line": {$: "Start"}};
}

function $is_open(_p_0) {
  if (_p_0.$ === "Open") {
    return true;
  } else {
    return false;
  }
}

function $is_caret(_p_0) {
  if (_p_0.$ === "Caret") {
    return true;
  } else {
    return false;
  }
}

function $is_colon(_p_0) {
  if (_p_0.$ === "Colon") {
    return true;
  } else {
    return false;
  }
}

function $is_cited(_l_0) {
  if (_l_0.$ === "Cited") {
    return true;
  } else {
    return false;
  }
}

function $spelt(_got_0, _p_0) {
  if (_p_0.$ === "Letter") {
    const _at_0 = _p_0["at"];
    return $Bool_pick($$Nat_is_eq(_got_0, _at_0), nat_chk(1 + _at_0), $$Bool_pick($$Nat_is_eq(_at_0, 0), 1, 0));
  } else {
    return 0;
  }
}

function $if_start(_line_0, _then_0) {
  if (_line_0.$ === "Start") {
    return _then_0;
  } else {
    return {$: "Inside"};
  }
}

function $line_after(_line_0, _p_0) {
  if (_p_0.$ === "Break") {
    return {$: "Start"};
  } else if (_p_0.$ === "Blank") {
    return $if_start(_line_0, {$: "Start"});
  } else if (_p_0.$ === "Mark") {
    return $if_start(_line_0, {$: "Cited"});
  } else {
    return {$: "Inside"};
  }
}

function $after(_g_0, _p_0) {
  const _got_0 = _g_0["got"];
  const _line_0 = _g_0["line"];
  return {$: "Gate", "open": $$is_open(_p_0), "got": $$spelt(_got_0, _p_0), "line": $$line_after(_line_0, _p_0)};
}

function $passes(_g_0, _p_0, _count_0) {
  const _open_0 = _g_0["open"];
  const _got_0 = _g_0["got"];
  const _line_0 = _g_0["line"];
  if (_p_0.$ === "Mark") {
    const _n_0 = _p_0["n"];
    return $Bool_and($$Nat_is_le(1, _n_0), $$Nat_is_le(_n_0, _count_0));
  } else {
    const _x_0 = $$Nat_is_eq($$spelt(_got_0, _p_0), 11);
    const _x_1 = $$Bool_and($$is_cited(_line_0), $$is_colon(_p_0));
    const _x_2 = $$Bool_and(_open_0, $$is_caret(_p_0));
    const _x_3 = (_x_0 || _x_1);
    return $Bool_not((_x_2 || _x_3));
  }
}

function $stand(_ok_0, _g_0, _p_0) {
  if (_ok_0) {
    return $after(_g_0, _p_0);
  } else {
    return _g_0;
  }
}

function $step(_g_0, _p_0, _count_0) {
  return {$: "Step", "shows": $$passes(_g_0, _p_0, _count_0), "next": $$stand($$passes(_g_0, _p_0, _count_0), _g_0, _p_0)};
}

function $keep(_ok_0, _p_0, _more_0) {
  if (_ok_0) {
    return {$: "Con", "head": _p_0, "tail": _more_0};
  } else {
    return _more_0;
  }
}

function $shown(_pieces_0, _g_0, _count_0) {
  if (_pieces_0.$ === "Nil") {
    return {$: "Nil"};
  } else {
    const _p_0 = _pieces_0["head"];
    const _more_0 = _pieces_0["tail"];
    return $keep($$passes(_g_0, _p_0, _count_0), _p_0, $$shown(_more_0, $$stand($$passes(_g_0, _p_0, _count_0), _g_0, _p_0), _count_0));
  }
}

function $gate_after($0, $1, $2) {
  for (;;) {
    {
      const _pieces_0 = $0;
      const _g_0 = $1;
      const _count_0 = $2;
      if (_pieces_0.$ === "Nil") {
        return _g_0;
      } else {
        const _p_0 = _pieces_0["head"];
        const _more_0 = _pieces_0["tail"];
        $0 = _more_0;
        $1 = $$stand($$passes(_g_0, _p_0, _count_0), _g_0, _p_0);
        $2 = _count_0;
        continue;
      }
    }
  }
}

function $Bool_pick(_c_0, _a_0, _b_0) {
  if (!_c_0) {
    return _b_0;
  } else {
    return _a_0;
  }
}

function $Nat_is_eq(_a_0, _b_0) {
  return $Cmp_is_eq(cmp_new(_a_0, _b_0));
}

function $Bool_and(_a_0, _b_0) {
  if (!_a_0) {
    return false;
  } else {
    return _b_0;
  }
}

function $Nat_is_le(_a_0, _b_0) {
  return $Cmp_is_le(cmp_new(_a_0, _b_0));
}

function $Bool_not(_b_0) {
  if (!_b_0) {
    return true;
  } else {
    return false;
  }
}

function $Cmp_is_eq(_c_0) {
  if (_c_0.$ === "EQ") {
    return true;
  } else {
    return false;
  }
}

function $Cmp_is_le(_c_0) {
  if (_c_0.$ === "GT") {
    return false;
  } else {
    return true;
  }
}

const $$Nat_is_eq = $Nat_is_eq;
const $$Bool_pick = $Bool_pick;
const $$is_open = $is_open;
const $$spelt = $spelt;
const $$line_after = $line_after;
const $$Nat_is_le = $Nat_is_le;
const $$is_caret = $is_caret;
const $$Bool_and = $Bool_and;
const $$is_cited = $is_cited;
const $$is_colon = $is_colon;
const $$passes = $passes;
const $$stand = $stand;
const $$shown = $shown;export default {
  "start": run_lib(() => run_loop($start()), 0),
  "is_open": run_lib((a0) => run_loop($is_open(a0)), 1),
  "is_caret": run_lib((a0) => run_loop($is_caret(a0)), 1),
  "is_colon": run_lib((a0) => run_loop($is_colon(a0)), 1),
  "is_cited": run_lib((a0) => run_loop($is_cited(a0)), 1),
  "spelt": run_lib((a0,a1) => run_loop($spelt(nat_in(a0),a1)), 2),
  "if_start": run_lib((a0,a1) => run_loop($if_start(a0,a1)), 2),
  "line_after": run_lib((a0,a1) => run_loop($line_after(a0,a1)), 2),
  "after": run_lib((a0,a1) => run_loop($after(a0,a1)), 2),
  "passes": run_lib((a0,a1,a2) => run_loop($passes(a0,a1,nat_in(a2))), 3),
  "stand": run_lib((a0,a1,a2) => run_loop($stand(a0,a1,a2)), 3),
  "step": run_lib((a0,a1,a2) => run_loop($step(a0,a1,nat_in(a2))), 3),
  "keep": run_lib((a0,a1,a2) => run_loop($keep(a0,a1,a2)), 3),
  "shown": run_lib((a0,a1,a2) => run_loop($shown(a0,a1,nat_in(a2))), 3),
  "gate_after": run_lib((a0,a1,a2) => run_loop($gate_after(a0,a1,nat_in(a2))), 3),
};
