import sql from "mssql";
import dbConfig from "../config/dbConfig.js";
export const createItem = async (item) => {
    try {
        const pool = await sql.connect(dbConfig);
        // Check if item already exists
        const existingItem = await pool
            .request()
            .input("ItemCode", sql.VarChar, item.ItemCode)
            .query("SELECT Quantity, TotalQty FROM Items WHERE ItemCode = @ItemCode");
        if (existingItem.recordset.length > 0) {
            // Item exists, update Quantity and TotalQty
            const currentQty = existingItem.recordset[0].Quantity;
            const currentTotal = existingItem.recordset[0].TotalQty;
            const newQty = currentQty + item.Quantity;
            const newTotal = currentTotal + item.Quantity;
            await pool
                .request()
                .input("ItemCode", sql.VarChar, item.ItemCode)
                .input("Quantity", sql.Int, newQty)
                .input("TotalQty", sql.Int, newTotal)
                .query("UPDATE Items SET Quantity = @Quantity, TotalQty = @TotalQty WHERE ItemCode = @ItemCode");
        }
        else {
            // Item doesn't exist, insert new
            await pool
                .request()
                .input("ItemCode", sql.VarChar, item.ItemCode)
                .input("ItemName", sql.VarChar, item.ItemName)
                .input("Quantity", sql.Int, item.Quantity)
                .input("TotalQty", sql.Int, item.Quantity)
                .input("CategoryID", sql.Int, item.CategoryID)
                .input("LocationID", sql.Int, item.LocationID)
                .query(`
          INSERT INTO Items 
          (ItemCode, ItemName, Quantity, TotalQty, CreatedAt, CategoryID, LocationID) 
          VALUES (@ItemCode, @ItemName, @Quantity, @TotalQty, GETDATE(), @CategoryID, @LocationID)
        `);
        }
    }
    catch (error) {
        console.error("Error creating item:", error);
        throw error;
    }
};
export const updateItem = async (ItemID, items) => {
    const pool = await sql.connect(dbConfig);
    const existingItem = await pool
        .request()
        .input("ItemID", sql.Int, ItemID)
        .query("SELECT Quantity, TotalQty FROM Items WHERE ItemID = @ItemID");
    const currentQty = existingItem.recordset[0]?.Quantity || 0;
    const currentTotalQty = existingItem.recordset[0]?.TotalQty || 0;
    const qtyDifference = items.Quantity - currentQty;
    const updatedTotalQty = currentTotalQty + qtyDifference;
    // Update item
    const result = await pool
        .request()
        .input("ItemID", sql.Int, ItemID)
        .input("ItemCode", sql.VarChar, items.ItemCode)
        .input("ItemName", sql.VarChar, items.ItemName)
        .input("Quantity", sql.Int, items.Quantity)
        .input("TotalQty", sql.Int, updatedTotalQty)
        .input("CategoryID", sql.Int, items.CategoryID)
        .input("LocationID", sql.Int, items.LocationID)
        .query(`
      UPDATE Items 
      SET ItemCode = @ItemCode, 
          ItemName = @ItemName, 
          Quantity = @Quantity, 
          TotalQty = @TotalQty,
          CategoryID = @CategoryID, 
          LocationID = @LocationID
      WHERE ItemID = @ItemID
    `);
    return result.rowsAffected[0];
};
export const getAllItems = async () => {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
        SELECT 
            i.ItemID, 
            i.ItemCode, 
            i.ItemName, 
            i.Quantity, 
            i.CreatedAt, 
            ct.CategoryName, 
            lt.LocationName 
        FROM Items i
        JOIN Categories ct ON i.CategoryID = ct.CategoryID
        JOIN Locations lt ON i.LocationID = lt.LocationID
    `);
    return result.recordset;
};
export const getAllCategories = async () => {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query("SELECT CategoryID, CategoryName FROM Categories");
    return result.recordset;
};
export const getAllLocations = async () => {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query("SELECT LocationID, LocationName FROM Locations");
    return result.recordset;
};
//# sourceMappingURL=itemService.js.map