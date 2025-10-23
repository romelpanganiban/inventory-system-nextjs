import sql from "mssql";
import type { MovementInput } from "../models/Movements.js";
export declare const createMovement: (ItemID: number, movement: MovementInput) => Promise<{
    success: boolean;
    message: string;
    error?: never;
} | {
    success: boolean;
    message: string;
    error: unknown;
}>;
export declare const getAllMovements: () => Promise<sql.IRecordSet<any>>;
export declare const updateMovement: (movementData: {
    MovementID: number;
    ItemID: number;
    UserID: number;
    Quantity: number;
    MovementType: string;
    FromLocationID: number;
    ToLocationID: number;
    Remarks?: string;
}) => Promise<{
    success: boolean;
    message: string;
    error?: never;
} | {
    success: boolean;
    message: string;
    error: unknown;
}>;
//# sourceMappingURL=movementService.d.ts.map