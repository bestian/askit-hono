# What an answer of Ask Audrey promises, whatever the model writes.
#
# Not promised:
# * That a source says what the sentence before its citation says. It is on the subject, and
#   whoever wants to know has to read it.
# * That packages/cf-ai-gateway/src/citations.ts names the signs rightly. test/citations.test.ts tries that.
# * That addresses of other sites are right. They pass.

import Base
import ./gate.bend as G

# ---------------------------------------------------------------------------
# The rulers. The laws measure with these and not with the functions of the
# program: otherwise a slip in the program would bend the ruler with it.
# ---------------------------------------------------------------------------

def sourced(p: G.Piece, count: Nat) -> Bool:
  match p:
    case G.Mark{+n}:
      Bool.and(Nat.is_le(1n, n), Nat.is_le(n, count))
    case _:
      True{}

# Every citation in this text has a source among so many.
def all_sourced(text: List<&2, G.Piece>, +count: Nat) -> Bool:
  match text:
    case Nil{}:
      True{}
    case Con{p, more}:
      Bool.and(sourced(p, count), all_sourced(more, count))

def opens(p: G.Piece) -> Bool:
  match p:
    case G.Open{}:
      True{}
    case _:
      False{}

def hats(p: G.Piece) -> Bool:
  match p:
    case G.Caret{}:
      True{}
    case _:
      False{}

# "[^" stands somewhere in this text without being a citation. `open` says that "[" stood before it.
def writes_a_mark(text: List<&2, G.Piece>, open: Bool) -> Bool:
  match text:
    case Nil{}:
      False{}
    case Con{+p, more}:
      Bool.or(Bool.and(open, hats(p)), writes_a_mark(more, opens(p)))

def spells(got: Nat, p: G.Piece) -> Nat:
  match p:
    case G.Letter{+at}:
      Bool.pick(Nat, Nat.is_eq(got, at), Nat.add(1n, at), Bool.pick(Nat, Nat.is_eq(at, 0n), 1n, 0n))
    case _:
      0n

# All eleven signs of "archive.tw/" stand in a row somewhere in this text. `got` of them stood before it.
def writes_an_address(text: List<&2, G.Piece>, +got: Nat) -> Bool:
  match text:
    case Nil{}:
      False{}
    case Con{+p, more}:
      Bool.or(Nat.is_eq(spells(got, p), 11n), writes_an_address(more, spells(got, p)))

def ends_a_label(line: G.Line, p: G.Piece) -> Bool:
  match line:
    case G.Cited{}:
      match p:
        case G.Colon{}:
          True{}
        case _:
          False{}
    case _:
      False{}

def from_start(line: G.Line, then: G.Line) -> G.Line:
  match line:
    case G.Start{}:
      then
    case _:
      G.Inside{}

def moves(line: G.Line, p: G.Piece) -> G.Line:
  match p:
    case G.Break{}:
      G.Start{}
    case G.Blank{}:
      from_start(line, G.Start{})
    case G.Mark{n}:
      from_start(line, G.Cited{})
    case _:
      G.Inside{}

# A line begins with a citation and a colon. Markdown reads that as the footnote itself.
def writes_a_footnote(text: List<&2, G.Piece>, +line: G.Line) -> Bool:
  match text:
    case Nil{}:
      False{}
    case Con{+p, more}:
      Bool.or(ends_a_label(line, p), writes_a_footnote(more, moves(line, p)))

# ---------------------------------------------------------------------------
# What is never shown
# ---------------------------------------------------------------------------

# Every citation has a source that was given.
law every_citation_has_a_source:
  for +pieces: List<&2, G.Piece>
  for +g: G.Gate
  for +count: Nat
  {all_sourced(G.shown(pieces, g, count), count) == True{} : Bool}

# The model cannot write a citation of its own: a reader would look for its footnote in vain.
law no_citation_of_its_own:
  for +pieces: List<&2, G.Piece>
  for +open: Bool
  for +got: Nat
  for +line: G.Line
  for +count: Nat
  {writes_a_mark(G.shown(pieces, G.Gate{open, got, line}, count), open) == False{} : Bool}

# Nor an address in the archive. Only the footnotes lead there.
law no_address_of_its_own:
  for +pieces: List<&2, G.Piece>
  for +open: Bool
  for +got: Nat
  for +line: G.Line
  for +count: Nat
  {writes_an_address(G.shown(pieces, G.Gate{open, got, line}, count), got) == False{} : Bool}

# Nor a footnote: it would take the place of the true one.
law no_footnote_of_its_own:
  for +pieces: List<&2, G.Piece>
  for +open: Bool
  for +got: Nat
  for +line: G.Line
  for +count: Nat
  {writes_a_footnote(G.shown(pieces, G.Gate{open, got, line}, count), line) == False{} : Bool}

# ---------------------------------------------------------------------------
# What is always shown
# ---------------------------------------------------------------------------

# A citation of a source that was given.
law a_true_citation_is_shown:
  for +g: G.Gate
  for +n: Nat
  for +count: Nat
  for from_one: {Nat.is_le(1n, n) == True{} : Bool}
  for to_the_last: {Nat.is_le(n, count) == True{} : Bool}
  {G.passes(g, G.Mark{n}, count) == True{} : Bool}

# Every sign that is none of the four above.
law every_other_sign_is_shown:
  for +g: G.Gate
  for +count: Nat
  {G.passes(g, G.Other{}, count) == True{} : Bool}

# ---------------------------------------------------------------------------
# How it comes in
# ---------------------------------------------------------------------------

# However the answer is cut on its way, the same is shown.
law however_it_is_cut:
  for +first: List<&2, G.Piece>
  for +second: List<&2, G.Piece>
  for +g: G.Gate
  for +count: Nat
  {G.shown(List.append(&2, G.Piece, first, second), g, count) == List.append(&2, G.Piece, G.shown(first, g, count), G.shown(second, G.gate_after(first, g, count), count)) : List<&2, G.Piece>}

def says(s: G.Step) -> Bool:
  match s:
    case G.Step{shows, next}:
      shows

def goes_to(s: G.Step) -> G.Gate:
  match s:
    case G.Step{shows, next}:
      next

# What the laws say of the whole holds for the loop that asks `step` for each piece.
law one_step_after_the_other:
  for +g: G.Gate
  for +p: G.Piece
  for +more: List<&2, G.Piece>
  for +count: Nat
  {G.shown(Con{p, more}, g, count) == G.keep(says(G.step(g, p, count)), p, G.shown(more, goes_to(G.step(g, p, count)), count)) : List<&2, G.Piece>}
