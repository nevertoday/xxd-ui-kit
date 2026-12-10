// @xxd/icons/nodes：图标的原始数据（每个图标是一组 [标签, 属性]）
export type IconNode = [tag: string, attrs: Record<string, string | number>];
export declare const ICON_ATTRIBUTES: Readonly<Record<string, string | number>>;
export declare const STAR_PATH: string;
export declare const ICON_NODES: Readonly<Record<string, IconNode[]>>;
export declare const ICON_ALIASES: Readonly<Record<string, string>>;
/** 对标 Phosphor 补画的几批（不进经典脚本 icons.js）：批名 → 这批的图标名 */
export declare const ICON_SETS: Readonly<Record<string, readonly string[]>>;
