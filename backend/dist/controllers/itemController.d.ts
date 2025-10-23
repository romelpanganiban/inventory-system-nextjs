import type { Request, Response } from "express";
export declare const getAllItems: (_req: Request, res: Response) => Promise<void>;
export declare const getAllCategories: (_req: Request, res: Response) => Promise<void>;
export declare const getAllLocations: (_req: Request, res: Response) => Promise<void>;
export declare const createItem: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateItem: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=itemController.d.ts.map