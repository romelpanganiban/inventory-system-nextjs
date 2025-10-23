import type { Request, Response } from "express";
export declare const getAllMovements: (_req: Request, res: Response) => Promise<void>;
export declare const createMovement: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const updateMovement: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=movementController.d.ts.map