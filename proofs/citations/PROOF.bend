import Base
import ./gate.bend as G
import ./LAWS.bend as L

# ---------------------------------------------------------------------------
# Truth values
# ---------------------------------------------------------------------------

def is_true(b: Bool) -> Type:
  match b:
    case True{}:
      Unit
    case False{}:
      Empty

def never(e: {False{} == True{} : Bool}) -> Empty:
  %Equal.sym(Bool, False{}, True{}, e) : {is_true(_) : Type}
  Unit{}

def and_no(b: Bool) -> {Bool.and(b, False{}) == False{} : Bool}:
  match b:
    case True{}:
      {==}
    case False{}:
      {==}

# If none of three is let through, each of them is false.
def first_no(a: Bool, +b: Bool, +c: Bool, e: {Bool.not(Bool.or(a, Bool.or(b, c))) == True{} : Bool}) -> {a == False{} : Bool}:
  match a:
    case True{}:
      Empty.absurd({True{} == False{} : Bool}, never(e))
    case False{}:
      {==}

def second_no(a: Bool, b: Bool, +c: Bool, e: {Bool.not(Bool.or(a, Bool.or(b, c))) == True{} : Bool}) -> {b == False{} : Bool}:
  match a:
    case True{}:
      Empty.absurd({b == False{} : Bool}, never(e))
    case False{}:
      match b:
        case True{}:
          Empty.absurd({True{} == False{} : Bool}, never(e))
        case False{}:
          {==}

def third_no(a: Bool, b: Bool, c: Bool, e: {Bool.not(Bool.or(a, Bool.or(b, c))) == True{} : Bool}) -> {c == False{} : Bool}:
  match a:
    case True{}:
      Empty.absurd({c == False{} : Bool}, never(e))
    case False{}:
      match b:
        case True{}:
          Empty.absurd({c == False{} : Bool}, never(e))
        case False{}:
          match c:
            case True{}:
              Empty.absurd({True{} == False{} : Bool}, never(e))
            case False{}:
              {==}

# What the gate lets through is none of the three.
def no_caret(p: G.Piece, +open: Bool, +got: Nat, +line: G.Line, +count: Nat, e: {G.passes(G.Gate{open, got, line}, p, count) == True{} : Bool}) -> {Bool.and(open, G.is_caret(p)) == False{} : Bool}:
  match p:
    case G.Mark{+n}:
      and_no(open)
    case G.Letter{+at}:
      first_no(Bool.and(open, G.is_caret(G.Letter{at})), Nat.is_eq(G.spelt(got, G.Letter{at}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Letter{at})), e)
    case G.Open{}:
      first_no(Bool.and(open, G.is_caret(G.Open{})), Nat.is_eq(G.spelt(got, G.Open{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Open{})), e)
    case G.Caret{}:
      first_no(Bool.and(open, G.is_caret(G.Caret{})), Nat.is_eq(G.spelt(got, G.Caret{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Caret{})), e)
    case G.Colon{}:
      first_no(Bool.and(open, G.is_caret(G.Colon{})), Nat.is_eq(G.spelt(got, G.Colon{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Colon{})), e)
    case G.Blank{}:
      first_no(Bool.and(open, G.is_caret(G.Blank{})), Nat.is_eq(G.spelt(got, G.Blank{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Blank{})), e)
    case G.Break{}:
      first_no(Bool.and(open, G.is_caret(G.Break{})), Nat.is_eq(G.spelt(got, G.Break{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Break{})), e)
    case G.Other{}:
      first_no(Bool.and(open, G.is_caret(G.Other{})), Nat.is_eq(G.spelt(got, G.Other{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Other{})), e)

def not_all(p: G.Piece, +open: Bool, +got: Nat, +line: G.Line, +count: Nat, e: {G.passes(G.Gate{open, got, line}, p, count) == True{} : Bool}) -> {Nat.is_eq(G.spelt(got, p), 11n) == False{} : Bool}:
  match p:
    case G.Mark{+n}:
      {==}
    case G.Letter{+at}:
      second_no(Bool.and(open, G.is_caret(G.Letter{at})), Nat.is_eq(G.spelt(got, G.Letter{at}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Letter{at})), e)
    case G.Open{}:
      second_no(Bool.and(open, G.is_caret(G.Open{})), Nat.is_eq(G.spelt(got, G.Open{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Open{})), e)
    case G.Caret{}:
      second_no(Bool.and(open, G.is_caret(G.Caret{})), Nat.is_eq(G.spelt(got, G.Caret{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Caret{})), e)
    case G.Colon{}:
      second_no(Bool.and(open, G.is_caret(G.Colon{})), Nat.is_eq(G.spelt(got, G.Colon{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Colon{})), e)
    case G.Blank{}:
      second_no(Bool.and(open, G.is_caret(G.Blank{})), Nat.is_eq(G.spelt(got, G.Blank{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Blank{})), e)
    case G.Break{}:
      second_no(Bool.and(open, G.is_caret(G.Break{})), Nat.is_eq(G.spelt(got, G.Break{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Break{})), e)
    case G.Other{}:
      second_no(Bool.and(open, G.is_caret(G.Other{})), Nat.is_eq(G.spelt(got, G.Other{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Other{})), e)

def no_label(p: G.Piece, +open: Bool, +got: Nat, +line: G.Line, +count: Nat, e: {G.passes(G.Gate{open, got, line}, p, count) == True{} : Bool}) -> {Bool.and(G.is_cited(line), G.is_colon(p)) == False{} : Bool}:
  match p:
    case G.Mark{+n}:
      and_no(G.is_cited(line))
    case G.Letter{+at}:
      third_no(Bool.and(open, G.is_caret(G.Letter{at})), Nat.is_eq(G.spelt(got, G.Letter{at}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Letter{at})), e)
    case G.Open{}:
      third_no(Bool.and(open, G.is_caret(G.Open{})), Nat.is_eq(G.spelt(got, G.Open{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Open{})), e)
    case G.Caret{}:
      third_no(Bool.and(open, G.is_caret(G.Caret{})), Nat.is_eq(G.spelt(got, G.Caret{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Caret{})), e)
    case G.Colon{}:
      third_no(Bool.and(open, G.is_caret(G.Colon{})), Nat.is_eq(G.spelt(got, G.Colon{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Colon{})), e)
    case G.Blank{}:
      third_no(Bool.and(open, G.is_caret(G.Blank{})), Nat.is_eq(G.spelt(got, G.Blank{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Blank{})), e)
    case G.Break{}:
      third_no(Bool.and(open, G.is_caret(G.Break{})), Nat.is_eq(G.spelt(got, G.Break{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Break{})), e)
    case G.Other{}:
      third_no(Bool.and(open, G.is_caret(G.Other{})), Nat.is_eq(G.spelt(got, G.Other{}), 11n), Bool.and(G.is_cited(line), G.is_colon(G.Other{})), e)

def in_range(p: G.Piece, +g: G.Gate, +count: Nat, e: {G.passes(g, p, count) == True{} : Bool}) -> {L.sourced(p, count) == True{} : Bool}:
  match p:
    case G.Mark{+n}:
      match g:
        case G.Gate{open, got, line}:
          e
    case G.Open{}:
      {==}
    case G.Caret{}:
      {==}
    case G.Colon{}:
      {==}
    case G.Blank{}:
      {==}
    case G.Break{}:
      {==}
    case G.Letter{at}:
      {==}
    case G.Other{}:
      {==}

# ---------------------------------------------------------------------------
# The rulers and the program see the same signs
# ---------------------------------------------------------------------------

def same_open(p: G.Piece) -> {L.opens(p) == G.is_open(p) : Bool}:
  match p:
    case G.Mark{n}:
      {==}
    case G.Open{}:
      {==}
    case G.Caret{}:
      {==}
    case G.Colon{}:
      {==}
    case G.Blank{}:
      {==}
    case G.Break{}:
      {==}
    case G.Letter{at}:
      {==}
    case G.Other{}:
      {==}

def same_caret(p: G.Piece) -> {L.hats(p) == G.is_caret(p) : Bool}:
  match p:
    case G.Mark{n}:
      {==}
    case G.Open{}:
      {==}
    case G.Caret{}:
      {==}
    case G.Colon{}:
      {==}
    case G.Blank{}:
      {==}
    case G.Break{}:
      {==}
    case G.Letter{at}:
      {==}
    case G.Other{}:
      {==}

def same_spelt(+got: Nat, p: G.Piece) -> {L.spells(got, p) == G.spelt(got, p) : Nat}:
  match p:
    case G.Mark{n}:
      {==}
    case G.Open{}:
      {==}
    case G.Caret{}:
      {==}
    case G.Colon{}:
      {==}
    case G.Blank{}:
      {==}
    case G.Break{}:
      {==}
    case G.Letter{at}:
      {==}
    case G.Other{}:
      {==}

def same_start(line: G.Line, +then: G.Line) -> {L.from_start(line, then) == G.if_start(line, then) : G.Line}:
  match line:
    case G.Start{}:
      {==}
    case G.Cited{}:
      {==}
    case G.Inside{}:
      {==}

def same_line(+line: G.Line, p: G.Piece) -> {L.moves(line, p) == G.line_after(line, p) : G.Line}:
  match p:
    case G.Mark{n}:
      same_start(line, G.Cited{})
    case G.Blank{}:
      same_start(line, G.Start{})
    case G.Open{}:
      {==}
    case G.Caret{}:
      {==}
    case G.Colon{}:
      {==}
    case G.Break{}:
      {==}
    case G.Letter{at}:
      {==}
    case G.Other{}:
      {==}

def same_label(line: G.Line, p: G.Piece) -> {L.ends_a_label(line, p) == Bool.and(G.is_cited(line), G.is_colon(p)) : Bool}:
  match line:
    case G.Start{}:
      {==}
    case G.Inside{}:
      {==}
    case G.Cited{}:
      match p:
        case G.Mark{n}:
          {==}
        case G.Open{}:
          {==}
        case G.Caret{}:
          {==}
        case G.Colon{}:
          {==}
        case G.Blank{}:
          {==}
        case G.Break{}:
          {==}
        case G.Letter{at}:
          {==}
        case G.Other{}:
          {==}

# ---------------------------------------------------------------------------
# What is never shown
# ---------------------------------------------------------------------------

def no_citation_of_its_own_step(ok: Bool, +p: G.Piece, +more: List<&2, G.Piece>, +open: Bool, +got: Nat, +line: G.Line, +count: Nat, yes: {L.writes_a_mark(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.is_open(p)) == False{} : Bool}, no: {L.writes_a_mark(G.shown(more, G.Gate{open, got, line}, count), open) == False{} : Bool})
    -> {G.passes(G.Gate{open, got, line}, p, count) == ok : Bool} -> {L.writes_a_mark(G.keep(ok, p, G.shown(more, G.stand(ok, G.Gate{open, got, line}, p), count)), open) == False{} : Bool}:
  match ok:
    case True{}:
      e =>
        %Equal.sym(Bool, L.opens(p), G.is_open(p), same_open(p)) : {Bool.or(Bool.and(open, L.hats(p)), L.writes_a_mark(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), _)) == False{} : Bool}
        %Equal.sym(Bool, L.hats(p), G.is_caret(p), same_caret(p)) : {Bool.or(Bool.and(open, _), L.writes_a_mark(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.is_open(p))) == False{} : Bool}
        %Equal.sym(Bool, Bool.and(open, G.is_caret(p)), False{}, no_caret(p, open, got, line, count, e)) : {Bool.or(_, L.writes_a_mark(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.is_open(p))) == False{} : Bool}
        yes
    case False{}:
      e => no

def no_citation_of_its_own(pieces: List<&2, G.Piece>, +open: Bool, +got: Nat, +line: G.Line, +count: Nat) -> {L.writes_a_mark(G.shown(pieces, G.Gate{open, got, line}, count), open) == False{} : Bool}:
  match pieces:
    case Nil{}:
      {==}
    case Con{+p, +more}:
      no_citation_of_its_own_step(G.passes(G.Gate{open, got, line}, p, count), p, more, open, got, line, count, no_citation_of_its_own(more, G.is_open(p), G.spelt(got, p), G.line_after(line, p), count), no_citation_of_its_own(more, open, got, line, count), {==})

def L.no_citation_of_its_own(pieces, open, got, line, count):
  no_citation_of_its_own(pieces, open, got, line, count)

def no_address_of_its_own_step(ok: Bool, +p: G.Piece, +more: List<&2, G.Piece>, +open: Bool, +got: Nat, +line: G.Line, +count: Nat, yes: {L.writes_an_address(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.spelt(got, p)) == False{} : Bool}, no: {L.writes_an_address(G.shown(more, G.Gate{open, got, line}, count), got) == False{} : Bool})
    -> {G.passes(G.Gate{open, got, line}, p, count) == ok : Bool} -> {L.writes_an_address(G.keep(ok, p, G.shown(more, G.stand(ok, G.Gate{open, got, line}, p), count)), got) == False{} : Bool}:
  match ok:
    case True{}:
      e =>
        %Equal.sym(Nat, L.spells(got, p), G.spelt(got, p), same_spelt(got, p)) : {Bool.or(Nat.is_eq(L.spells(got, p), 11n), L.writes_an_address(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), _)) == False{} : Bool}
        %Equal.sym(Nat, L.spells(got, p), G.spelt(got, p), same_spelt(got, p)) : {Bool.or(Nat.is_eq(_, 11n), L.writes_an_address(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.spelt(got, p))) == False{} : Bool}
        %Equal.sym(Bool, Nat.is_eq(G.spelt(got, p), 11n), False{}, not_all(p, open, got, line, count, e)) : {Bool.or(_, L.writes_an_address(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.spelt(got, p))) == False{} : Bool}
        yes
    case False{}:
      e => no

def no_address_of_its_own(pieces: List<&2, G.Piece>, +open: Bool, +got: Nat, +line: G.Line, +count: Nat) -> {L.writes_an_address(G.shown(pieces, G.Gate{open, got, line}, count), got) == False{} : Bool}:
  match pieces:
    case Nil{}:
      {==}
    case Con{+p, +more}:
      no_address_of_its_own_step(G.passes(G.Gate{open, got, line}, p, count), p, more, open, got, line, count, no_address_of_its_own(more, G.is_open(p), G.spelt(got, p), G.line_after(line, p), count), no_address_of_its_own(more, open, got, line, count), {==})

def L.no_address_of_its_own(pieces, open, got, line, count):
  no_address_of_its_own(pieces, open, got, line, count)

def no_footnote_of_its_own_step(ok: Bool, +p: G.Piece, +more: List<&2, G.Piece>, +open: Bool, +got: Nat, +line: G.Line, +count: Nat, yes: {L.writes_a_footnote(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.line_after(line, p)) == False{} : Bool}, no: {L.writes_a_footnote(G.shown(more, G.Gate{open, got, line}, count), line) == False{} : Bool})
    -> {G.passes(G.Gate{open, got, line}, p, count) == ok : Bool} -> {L.writes_a_footnote(G.keep(ok, p, G.shown(more, G.stand(ok, G.Gate{open, got, line}, p), count)), line) == False{} : Bool}:
  match ok:
    case True{}:
      e =>
        %Equal.sym(G.Line, L.moves(line, p), G.line_after(line, p), same_line(line, p)) : {Bool.or(L.ends_a_label(line, p), L.writes_a_footnote(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), _)) == False{} : Bool}
        %Equal.sym(Bool, L.ends_a_label(line, p), Bool.and(G.is_cited(line), G.is_colon(p)), same_label(line, p)) : {Bool.or(_, L.writes_a_footnote(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.line_after(line, p))) == False{} : Bool}
        %Equal.sym(Bool, Bool.and(G.is_cited(line), G.is_colon(p)), False{}, no_label(p, open, got, line, count, e)) : {Bool.or(_, L.writes_a_footnote(G.shown(more, G.Gate{G.is_open(p), G.spelt(got, p), G.line_after(line, p)}, count), G.line_after(line, p))) == False{} : Bool}
        yes
    case False{}:
      e => no

def no_footnote_of_its_own(pieces: List<&2, G.Piece>, +open: Bool, +got: Nat, +line: G.Line, +count: Nat) -> {L.writes_a_footnote(G.shown(pieces, G.Gate{open, got, line}, count), line) == False{} : Bool}:
  match pieces:
    case Nil{}:
      {==}
    case Con{+p, +more}:
      no_footnote_of_its_own_step(G.passes(G.Gate{open, got, line}, p, count), p, more, open, got, line, count, no_footnote_of_its_own(more, G.is_open(p), G.spelt(got, p), G.line_after(line, p), count), no_footnote_of_its_own(more, open, got, line, count), {==})

def L.no_footnote_of_its_own(pieces, open, got, line, count):
  no_footnote_of_its_own(pieces, open, got, line, count)

def sourced_step(ok: Bool, +p: G.Piece, +more: List<&2, G.Piece>, +g: G.Gate, +count: Nat, rest: {L.all_sourced(G.shown(more, G.stand(ok, g, p), count), count) == True{} : Bool})
    -> {G.passes(g, p, count) == ok : Bool} -> {L.all_sourced(G.keep(ok, p, G.shown(more, G.stand(ok, g, p), count)), count) == True{} : Bool}:
  match ok:
    case True{}:
      e =>
        %Equal.sym(Bool, L.sourced(p, count), True{}, in_range(p, g, count, e)) : {Bool.and(_, L.all_sourced(G.shown(more, G.after(g, p), count), count)) == True{} : Bool}
        rest
    case False{}:
      e => rest

def every_citation(pieces: List<&2, G.Piece>, +g: G.Gate, +count: Nat) -> {L.all_sourced(G.shown(pieces, g, count), count) == True{} : Bool}:
  match pieces:
    case Nil{}:
      {==}
    case Con{+p, +more}:
      sourced_step(G.passes(g, p, count), p, more, g, count, every_citation(more, G.stand(G.passes(g, p, count), g, p), count), {==})

def L.every_citation_has_a_source(pieces, g, count):
  every_citation(pieces, g, count)

# ---------------------------------------------------------------------------
# What is always shown
# ---------------------------------------------------------------------------

def true_citation(g: G.Gate, +n: Nat, +count: Nat, a: {Nat.is_le(1n, n) == True{} : Bool}, b: {Nat.is_le(n, count) == True{} : Bool}) -> {G.passes(g, G.Mark{n}, count) == True{} : Bool}:
  match g:
    case G.Gate{open, got, line}:
      %Equal.sym(Bool, Nat.is_le(1n, n), True{}, a) : {Bool.and(_, Nat.is_le(n, count)) == True{} : Bool}
      b

def L.a_true_citation_is_shown(g, n, count, from_one, to_the_last):
  true_citation(g, n, count, from_one, to_the_last)

def other_sign(open: Bool, line: G.Line) -> {Bool.not(Bool.or(Bool.and(open, False{}), Bool.or(False{}, Bool.and(G.is_cited(line), False{})))) == True{} : Bool}:
  match open:
    case True{}:
      match line:
        case G.Start{}:
          {==}
        case G.Cited{}:
          {==}
        case G.Inside{}:
          {==}
    case False{}:
      match line:
        case G.Start{}:
          {==}
        case G.Cited{}:
          {==}
        case G.Inside{}:
          {==}

def any_gate(g: G.Gate, +count: Nat) -> {G.passes(g, G.Other{}, count) == True{} : Bool}:
  match g:
    case G.Gate{open, got, line}:
      other_sign(open, line)

def L.every_other_sign_is_shown(g, count):
  any_gate(g, count)

# ---------------------------------------------------------------------------
# How it comes in
# ---------------------------------------------------------------------------

def keep_append(ok: Bool, +p: G.Piece, +a: List<&2, G.Piece>, +b: List<&2, G.Piece>) -> {G.keep(ok, p, List.append(&2, G.Piece, a, b)) == List.append(&2, G.Piece, G.keep(ok, p, a), b) : List<&2, G.Piece>}:
  match ok:
    case True{}:
      {==}
    case False{}:
      {==}

def cut(one: List<&2, G.Piece>, +two: List<&2, G.Piece>, +g: G.Gate, +count: Nat) -> {G.shown(List.append(&2, G.Piece, one, two), g, count) == List.append(&2, G.Piece, G.shown(one, g, count), G.shown(two, G.gate_after(one, g, count), count)) : List<&2, G.Piece>}:
  match one:
    case Nil{}:
      {==}
    case Con{+p, +more}:
      %Equal.sym(List<&2, G.Piece>, G.shown(List.append(&2, G.Piece, more, two), G.stand(G.passes(g, p, count), g, p), count), List.append(&2, G.Piece, G.shown(more, G.stand(G.passes(g, p, count), g, p), count), G.shown(two, G.gate_after(more, G.stand(G.passes(g, p, count), g, p), count), count)), cut(more, two, G.stand(G.passes(g, p, count), g, p), count))
        : {G.keep(G.passes(g, p, count), p, _) == List.append(&2, G.Piece, G.keep(G.passes(g, p, count), p, G.shown(more, G.stand(G.passes(g, p, count), g, p), count)), G.shown(two, G.gate_after(more, G.stand(G.passes(g, p, count), g, p), count), count)) : List<&2, G.Piece>}
      keep_append(G.passes(g, p, count), p, G.shown(more, G.stand(G.passes(g, p, count), g, p), count), G.shown(two, G.gate_after(more, G.stand(G.passes(g, p, count), g, p), count), count))

def L.however_it_is_cut(first, second, g, count):
  cut(first, second, g, count)

def L.one_step_after_the_other(g, p, more, count):
  {==}
