import * as cases from "change-case";

export const caseTypes = {
    upper: 'upper',
    lower: 'lower',
    camel: 'camel',
    capital: 'capital',
    constant: 'constant',
    dot: 'dot',
    none: 'none',
    kebab: 'kebab',
    pascal: 'pascal',
    sentence: 'sentence',
    snake: 'snake',
} as const;

export type CaseType = keyof typeof caseTypes;

const changeCaseFunctions: Record<CaseType, (text: string) => string> = {
    upper: text => text.toUpperCase(),
    lower: text => text.toLowerCase(),
    camel: cases.camelCase,
    capital: cases.capitalCase,
    constant: cases.constantCase,
    dot: cases.dotCase,
    kebab: cases.kebabCase,
    none: cases.noCase,
    pascal: cases.pascalCase,
    sentence: cases.sentenceCase,
    snake: cases.snakeCase,
};

// Converts a single line, keeping its leading and trailing whitespace untouched.
function transformLine(line: string, convert: (text: string) => string): string {
    const match = /^(\s*)(.*?)(\s*)$/s.exec(line);
    if (!match || match[2] === '') {
        // Empty or whitespace-only: nothing to convert.
        return line;
    }
    const [, leading, content, trailing] = match;
    return `${leading}${convert(content)}${trailing}`;
}

/**
 * Converts the case of `text`. Each line is converted on its own, so line breaks
 * (\n, \r\n, \r) and each line's surrounding whitespace are preserved.
 */
export function transformCase(text: string, caseType: CaseType): string {
    if (!Object.hasOwn(changeCaseFunctions, caseType)) {
        throw new Error(`Case type ${caseType} not found`);
    }
    const convert = changeCaseFunctions[caseType];

    // The capture group keeps the line breaks in the split result at odd indexes.
    return text
        .split(/(\r\n|\r|\n)/)
        .map((part, index) => (index % 2 === 1 ? part : transformLine(part, convert)))
        .join('');
}
