/**
 * Turns the answer that a model writes into one whose citations all lead somewhere.
 *
 * It takes one sign at a time and keeps back only what may still become a citation or an
 * address in the archive, so the way in which a stream is cut cannot matter. All that it lets
 * go passes the gate, whose promises are proved in proofs/citations/LAWS.bend: no citation
 * without a source, and no citation, footnote or archive address of the model's own. The
 * footnotes are made from the citations that passed.
 */
import gate from './citationGate.mjs';
const ADDRESSES = ['', 'www.'].flatMap((host) => ['https://', 'http://', ''].map((scheme) => `${scheme}${host}archive.tw/`));
const ADDRESS_ENDS = /[\s)[\]，。,.；;！？!?]/;
const LINKED_ADDRESS_ENDS = /[\s)]/;
const ADDRESS_MAX = 512;
const BODY_MAX = 64;
const DEPTH_MAX = 8;
const NUMBERS = /^\^?\d+(?:\s*,\s*\^?\d+)*$/;
const GONE = Symbol('an address stood here');
function pieceOf(sign) {
    if (typeof sign !== 'string')
        return { $: 'Mark', n: sign.source };
    if (sign === '[')
        return { $: 'Open' };
    if (sign === '^')
        return { $: 'Caret' };
    if (sign === ':')
        return { $: 'Colon' };
    if (sign === '\n' || sign === '\r')
        return { $: 'Break' };
    // Quotes and lists may begin a line without beginning its text.
    if (' \t>-*+'.includes(sign))
        return { $: 'Blank' };
    const at = 'archive.tw/'.indexOf(sign.toLowerCase());
    return at < 0 ? { $: 'Other' } : { $: 'Letter', at };
}
export class Citations {
    footnotes;
    held = '';
    address = null;
    before = '';
    open = [];
    closed = null;
    state = gate.start();
    used = new Set();
    out = '';
    constructor(footnotes) {
        this.footnotes = footnotes;
    }
    write(text) {
        for (let index = 0; index < text.length; index += 1)
            this.read(text[index]);
        return this.take();
    }
    /** The rest of the answer. A citation or an address that breaks off is left out. */
    end() {
        const { held } = this;
        this.held = '';
        if (held.includes('://'))
            this.bracket(GONE);
        else
            for (const sign of held)
                this.bracket(sign);
        this.release();
        const last = this.open.length - 1;
        this.open.forEach((body, index) => {
            if (index === last && NUMBERS.test(textOf(body)))
                return;
            this.show('[');
            body.forEach((sign) => this.show(sign));
        });
        this.open = [];
        return this.take();
    }
    notes() {
        return [...this.used]
            .sort((a, b) => a - b)
            .map((source) => `[^${source}]: ${this.footnotes[source - 1]}\n`)
            .join('');
    }
    take() {
        const { out } = this;
        this.out = '';
        return out;
    }
    read(sign) {
        if (this.address) {
            const ends = this.address.linked ? LINKED_ADDRESS_ENDS : ADDRESS_ENDS;
            this.address.length += 1;
            if (!ends.test(sign) && this.address.length <= ADDRESS_MAX)
                return;
            this.address = null;
        }
        this.held += sign;
        while (this.held && !ADDRESSES.some((address) => address.startsWith(this.held.toLowerCase()))) {
            this.bracket(this.held[0]);
            this.held = this.held.slice(1);
        }
        if (!ADDRESSES.includes(this.held.toLowerCase()))
            return;
        this.held = '';
        this.address = { linked: this.before === '](', length: 0 };
        this.bracket(GONE);
    }
    bracket(sign) {
        this.before = sign === GONE ? '' : (this.before + sign).slice(-2);
        if (this.closed) {
            const { tail } = this.closed;
            if (tail === '' && sign === '(') {
                this.closed.tail = '(';
                return;
            }
            if (tail === '(' && sign === GONE) {
                this.closed.tail = '(gone';
                return;
            }
            const linked = tail === '(gone' && sign === ')';
            this.release(linked);
            if (linked)
                return;
        }
        if (sign === GONE)
            return;
        if (sign === '[') {
            if (this.open.length === DEPTH_MAX)
                this.giveUp();
            this.open.push([]);
        }
        else if (sign === ']' && this.open.length > 0) {
            this.closed = { body: this.open.pop(), tail: '' };
        }
        else {
            this.pass([sign]);
        }
    }
    /** Decides what a closed bracket was. An answer that breaks off inside a link had a link. */
    release(linked = this.closed?.tail === '(gone') {
        if (!this.closed)
            return;
        const { body, tail } = this.closed;
        this.closed = null;
        const text = textOf(body);
        if (NUMBERS.test(text)) {
            const known = text
                .split(',')
                .map((number) => Number(number.replace(/\D/g, '')))
                .filter((source) => source >= 1 && source <= this.footnotes.length);
            this.pass(known.flatMap((source, index) => (index ? [',', ' ', { source }] : [{ source }])));
        }
        else {
            this.pass(linked ? body : ['[', ...body, ']']);
        }
        if (tail && !linked)
            this.pass(['(']);
    }
    pass(signs) {
        const body = this.open.at(-1);
        if (!body) {
            signs.forEach((sign) => this.show(sign));
            return;
        }
        body.push(...signs);
        if (body.length > BODY_MAX)
            this.giveUp();
    }
    /** What is this long or this deep is no citation, and neither is anything around it. */
    giveUp() {
        const { open } = this;
        this.open = [];
        for (const body of open)
            ['[', ...body].forEach((sign) => this.show(sign));
    }
    show(sign) {
        const { shows, next } = gate.step(this.state, pieceOf(sign), this.footnotes.length);
        this.state = next;
        if (!shows)
            return;
        if (typeof sign === 'string') {
            this.out += sign;
            return;
        }
        this.used.add(sign.source);
        this.out += `[^${sign.source}]`;
    }
}
/** The text in a bracket, or nothing if a citation stands in it. */
function textOf(body) {
    return body.every((sign) => typeof sign === 'string') ? body.join('').trim() : '';
}
export function citationStream(footnotes) {
    const citations = new Citations(footnotes);
    return new TransformStream({
        transform(chunk, controller) {
            const text = citations.write(chunk);
            if (text)
                controller.enqueue(text);
        },
        flush(controller) {
            const text = citations.end();
            if (text)
                controller.enqueue(text);
            const notes = citations.notes();
            if (notes)
                controller.enqueue(`\n\n${notes}`);
        },
    });
}
