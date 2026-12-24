export declare class Citations {
    private readonly footnotes;
    private held;
    private address;
    private before;
    private open;
    private closed;
    private state;
    private readonly used;
    private out;
    constructor(footnotes: string[]);
    write(text: string): string;
    /** The rest of the answer. A citation or an address that breaks off is left out. */
    end(): string;
    notes(): string;
    private take;
    private read;
    private bracket;
    /** Decides what a closed bracket was. An answer that breaks off inside a link had a link. */
    private release;
    private pass;
    /** What is this long or this deep is no citation, and neither is anything around it. */
    private giveUp;
    private show;
}
export declare function citationStream(footnotes: string[]): TransformStream<string, string>;
//# sourceMappingURL=citations.d.ts.map