export type Piece =
  | { $: 'Mark'; n: number }
  | { $: 'Letter'; at: number }
  | { $: 'Open' | 'Caret' | 'Colon' | 'Blank' | 'Break' | 'Other' }

export type Line = { $: 'Start' | 'Cited' | 'Inside' }
export type Gate = { $: 'Gate'; open: boolean; got: number; line: Line }

declare const gate: {
  start(): Gate
  step(gate: Gate, piece: Piece, sources: number): { $: 'Step'; shows: boolean; next: Gate }
}
export default gate
