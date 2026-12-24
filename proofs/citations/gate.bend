# The last gate before an answer is shown. LAWS.bend says what it promises.
#
# The model writes text. packages/cf-ai-gateway/src/citations.ts turns it into pieces, one for each sign and
# one for each citation, and shows only what `step` lets through. No text comes in here.

import Base

type Piece is Data:
  Mark{n: Nat}        # a citation of source n, shown as [^n]
  Open{}              # [
  Caret{}             # ^
  Colon{}             # :
  Blank{}             # a space or a tab
  Break{}             # the end of a line
  Letter{at: Nat}     # a sign of "archive.tw/", by its place there, from 0 to 10
  Other{}

# Where the line stands: nothing in it yet, a citation and nothing else, or more.
type Line is Data:
  Start{}
  Cited{}
  Inside{}

# What was shown last: an open bracket, so many signs of the address in a row, and the line.
type Gate is Data:
  Gate{open: Bool, got: Nat, line: Line}

type Step is Data:
  Step{shows: Bool, next: Gate}

def start() -> Gate:
  Gate{False{}, 0n, Start{}}

def is_open(p: Piece) -> Bool:
  match p:
    case Open{}:
      True{}
    case _:
      False{}

def is_caret(p: Piece) -> Bool:
  match p:
    case Caret{}:
      True{}
    case _:
      False{}

def is_colon(p: Piece) -> Bool:
  match p:
    case Colon{}:
      True{}
    case _:
      False{}

def is_cited(l: Line) -> Bool:
  match l:
    case Cited{}:
      True{}
    case _:
      False{}

# How many signs of the address stand in a row after this piece. No sign comes twice in "archive.tw/".
def spelt(got: Nat, p: Piece) -> Nat:
  match p:
    case Letter{+at}:
      Bool.pick(Nat, Nat.is_eq(got, at), Nat.add(1n, at), Bool.pick(Nat, Nat.is_eq(at, 0n), 1n, 0n))
    case _:
      0n

def if_start(line: Line, then: Line) -> Line:
  match line:
    case Start{}:
      then
    case _:
      Inside{}

def line_after(line: Line, p: Piece) -> Line:
  match p:
    case Break{}:
      Start{}
    case Blank{}:
      if_start(line, Start{})
    case Mark{n}:
      if_start(line, Cited{})
    case _:
      Inside{}

def after(g: Gate, +p: Piece) -> Gate:
  match g:
    case Gate{open, got, line}:
      Gate{is_open(p), spelt(got, p), line_after(line, p)}

# A citation needs a source. A sign must not begin a citation of the model's own, complete an
# address of its own or turn a citation at the beginning of a line into a footnote.
def passes(g: Gate, +p: Piece, count: Nat) -> Bool:
  match g:
    case Gate{open, got, line}:
      match p:
        case Mark{+n}:
          Bool.and(Nat.is_le(1n, n), Nat.is_le(n, count))
        case _:
          Bool.not(Bool.or(Bool.and(open, is_caret(p)), Bool.or(Nat.is_eq(spelt(got, p), 11n), Bool.and(is_cited(line), is_colon(p)))))

def stand(ok: Bool, g: Gate, p: Piece) -> Gate:
  match ok:
    case True{}:
      after(g, p)
    case False{}:
      g

def step(+g: Gate, +p: Piece, +count: Nat) -> Step:
  Step{passes(g, p, count), stand(passes(g, p, count), g, p)}

def keep(ok: Bool, p: Piece, more: List<&2, Piece>) -> List<&2, Piece>:
  match ok:
    case True{}:
      Con{p, more}
    case False{}:
      more

# All that is shown of these pieces, step by step.
def shown(pieces: List<&2, Piece>, +g: Gate, +count: Nat) -> List<&2, Piece>:
  match pieces:
    case Nil{}:
      Nil{}
    case Con{+p, more}:
      keep(passes(g, p, count), p, shown(more, stand(passes(g, p, count), g, p), count))

# The gate after these pieces.
def gate_after(pieces: List<&2, Piece>, +g: Gate, +count: Nat) -> Gate:
  match pieces:
    case Nil{}:
      g
    case Con{+p, more}:
      gate_after(more, stand(passes(g, p, count), g, p), count)
