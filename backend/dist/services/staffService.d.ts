export declare const getItemByCode: (code: string) => Promise<{
    success: boolean;
    message: string;
    data: null;
    error?: never;
} | {
    success: boolean;
    data: any;
    message?: never;
    error?: never;
} | {
    success: boolean;
    message: string;
    error: unknown;
    data?: never;
}>;
//# sourceMappingURL=staffService.d.ts.map