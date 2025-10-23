import sql from "mssql";
import dbConfig from "../config/dbConfig.js";
import type { Movements } from "../models/Movements.js";
import {v4 as uuidv4} from "uuid";


export const getItemByCode = async (code: string) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool
            .request()
            .input("ItemCode", sql.VarChar, code)
            .query(`
                SELECT
                    ItemID,
                    ItemCode,
                    ItemName,
                    Quantity,
                    TotalQty,
                    LocationID,
                    (SELECT LocationName FROM Locations WHERE LocationID = Items.LocationID) AS FromLocationName
                FROM Items
                WHERE ItemCode = @ItemCode
            `);

        if (!result.recordset.length) {
            return { success: false, message: "Item not found", data: null };
        }

        return { success: true, data: result.recordset[0] };
    } catch (err) {
        console.error("SQL Error:", err);
        return { success: false, message: "Database error", error: err };
    }
};

