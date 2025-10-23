import sql from "mssql";
import dbConfig from "../config/dbConfig.js";
import type { Movements } from "../models/Movements.js";
import type { MovementInput } from "../models/Movements.js";
import { error } from "node:console";
import {v4 as uuidv4} from "uuid";


export const createMovement = async (ItemID: number, movement: MovementInput) => {
    const pool = await sql.connect(dbConfig);
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        const request1 = new sql.Request(transaction);
        const itemResult = await request1
            .input("ItemID", sql.Int, ItemID)
            .query("SELECT Quantity, TotalQty FROM Items WHERE ItemID = @ItemID");

        if (itemResult.recordset.length === 0) {
            await transaction.rollback();
            console.error("No item found with the given ItemID.");
            return { success: false, message: "Item not found." };
        }

        const item = itemResult.recordset[0];
        let newQuantity = item.Quantity;
        let newTotalQty = item.TotalQty;
        const transactionID = uuidv4();

        switch (movement.MovementType) {
            case "OUT":
                if (item.Quantity < movement.Quantity) {
                    await transaction.rollback();
                    return { success: false, message: "Not enough stock." };
                }
                newQuantity -= movement.Quantity;
                newTotalQty -= movement.Quantity;
                break;

            case "IN":
                newQuantity += movement.Quantity;
                newTotalQty += movement.Quantity;
                break;

            case "TRANSFER":
                // No quantity change
                break;

            default:
                await transaction.rollback();
                return { success: false, message: "Invalid movement type." };
        }

        const request2 = new sql.Request(transaction);
        await request2
            .input("ItemID", sql.Int, ItemID)
            .input("UserID", sql.Int, movement.UserID)
            .input("TransactionID", sql.VarChar(150), transactionID)
            .input("MovementType", sql.VarChar(50), movement.MovementType)
            .input("FromLocationID", sql.Int, movement.FromLocationID)
            .input("ToLocationID", sql.Int, movement.ToLocationID)
            .input("Remarks", sql.VarChar(255), movement.Remarks || null)
            .input("Quantity", sql.Int, movement.Quantity)
            .query(`
                INSERT INTO Movements 
                (ItemID, UserID, TransactionID, MovementType, Quantity, FromLocationID, ToLocationID,
                Remarks, CreatedAt)
                VALUES 
                (@ItemID, @UserID, @TransactionID, @MovementType, @Quantity, @FromLocationID, @ToLocationID, 
                @Remarks, GETDATE())
            `);

        if (movement.MovementType === "IN" || movement.MovementType === "OUT") {
            const request3 = new sql.Request(transaction);
            await request3
                .input("newQuantity", sql.Int, newQuantity)
                .input("newTotalQty", sql.Int, newTotalQty)
                .input("ItemID", sql.Int, ItemID)
                .query(`
                    UPDATE Items 
                    SET Quantity = @newQuantity, TotalQty = @newTotalQty 
                    WHERE ItemID = @ItemID
                `);
        }

        await transaction.commit();
        return { success: true, message: "Movement recorded successfully." };

    } catch (err) {
        await transaction.rollback();
        console.error("Transaction failed:", err);
        return { success: false, message: "Transaction failed.", error: err };
    }
};


export const getAllMovements = async () => {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`SELECT m.MovementID, 
    i.ItemCode as ItemCode, 
    a.EmployeeNumber as EmployeeNumber, 
    m.TransactionID, 
    m.MovementType, 
    m.Remarks,
    m.CreatedAt,
    m.Quantity,
    fl.LocationName as FromLocation, 
    tl.LocationName as ToLocation FROM Movements m 
        INNER JOIN Items i 
        ON m.ItemID = i.ItemID 
        INNER JOIN Accounts a 
        ON m.UserID = a.UserID 
        INNER JOIN Locations fl 
        ON m.FromLocationID = fl.LocationID
        INNER JOIN Locations tl 
        ON m.ToLocationID = tl.LocationID`); 

    return result.recordset;
};

export const updateMovement = async (movementData: {
    MovementID: number;
    ItemID: number;
    UserID: number;
    Quantity: number;
    MovementType: string;
    FromLocationID: number;
    ToLocationID: number;
    Remarks?: string;
}) => {
    const {
        MovementID,
        ItemID,
        UserID,
        Quantity,
        MovementType,
        FromLocationID,
        ToLocationID,
        Remarks
    } = movementData;

    try {
        const pool = await sql.connect(dbConfig);
        const transaction = new sql.Transaction(pool);
        await transaction.begin();

        // Check if movement exists
        const checkRequest = new sql.Request(transaction);
        const movementResult = await checkRequest
            .input("MovementID", sql.Int, MovementID)
            .query("SELECT * FROM Movements WHERE MovementID = @MovementID");

        if (movementResult.recordset.length === 0) {
            await transaction.rollback();
            return { success: false, message: "Movement not found" };
        }

        // Update movement record
        const updateRequest = new sql.Request(transaction);
        await updateRequest
            .input("MovementID", sql.Int, MovementID)
            .input("ItemID", sql.Int, ItemID)
            .input("UserID", sql.Int, UserID)
            .input("Quantity", sql.Int, Quantity)
            .input("MovementType", sql.VarChar(50), MovementType)
            .input("FromLocationID", sql.Int, FromLocationID)
            .input("ToLocationID", sql.Int, ToLocationID)
            .input("Remarks", sql.VarChar(255), Remarks || null)
            .query(`
                UPDATE Movements
                SET ItemID = @ItemID,
                    UserID = @UserID,
                    Quantity = @Quantity,
                    MovementType = @MovementType,
                    FromLocationID = @FromLocationID,
                    ToLocationID = @ToLocationID,
                    Remarks = @Remarks
                WHERE MovementID = @MovementID
            `);

        await transaction.commit();
        return { success: true, message: "Movement updated successfully" };

    } catch (err) {
        console.error("SQL Error:", err);
        return { success: false, message: "Database error", error: err };
    }
};