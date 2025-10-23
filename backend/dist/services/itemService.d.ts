import sql from "mssql";
import type { Items } from "../models/Items.js";
import type { ItemUpdatePayload } from "../models/Items.js";
export declare const createItem: (item: Items) => Promise<void>;
export declare const updateItem: (ItemID: number, items: ItemUpdatePayload) => Promise<number | undefined>;
export declare const getAllItems: () => Promise<sql.IRecordSet<any>>;
export declare const getAllCategories: () => Promise<sql.IRecordSet<any>>;
export declare const getAllLocations: () => Promise<sql.IRecordSet<any>>;
//# sourceMappingURL=itemService.d.ts.map