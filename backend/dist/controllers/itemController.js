import * as itemService from "../services/itemService.js";
export const getAllItems = async (_req, res) => {
    try {
        const items = await itemService.getAllItems();
        res.json(items);
    }
    catch (err) {
        console.error(err);
        res.status(500).send("server error");
    }
};
export const getAllCategories = async (_req, res) => {
    try {
        const categories = await itemService.getAllCategories();
        res.json(categories);
    }
    catch (err) {
        console.error(err);
        res.status(500).send("server error");
    }
};
export const getAllLocations = async (_req, res) => {
    try {
        const location = await itemService.getAllLocations();
        res.json(location);
    }
    catch (err) {
        console.error(err);
        res.status(500).send("server error");
    }
};
export const createItem = async (req, res) => {
    const { ItemCode, ItemName, Quantity, CategoryID, LocationID } = req.body;
    // Validate required fields
    if (!ItemCode || !ItemName || !Quantity || !CategoryID || !LocationID) {
        return res.status(400).send("Missing required fields");
    }
    try {
        await itemService.createItem({ ItemCode, ItemName, Quantity, CategoryID, LocationID, ItemID: 0, CreatedAt: new Date() });
        res.status(201).send("Item created or updated successfully");
    }
    catch (err) {
        console.error("SQL error:", err);
        res.status(500).send("Database error");
    }
};
export const updateItem = async (req, res) => {
    const { ItemID } = req.params;
    if (!ItemID)
        return res.status(400).send("misisng ItemID");
    const itemIDNum = parseInt(ItemID, 10);
    const { ItemCode, ItemName, Quantity, CategoryID, LocationID } = req.body;
    if (isNaN(itemIDNum)) {
        return res.status(400).send("Invalid ItemID");
    }
    if (!ItemCode || !ItemName || Quantity == null || !CategoryID || !LocationID) {
        return res.status(400).send("Missing required fields");
    }
    try {
        const rowsAffected = await itemService.updateItem(itemIDNum, { ItemCode, ItemName, Quantity, CategoryID, LocationID });
        if (rowsAffected === 0) {
            return res.status(404).send("Item not found");
        }
        res.status(200).send("User updated successfully");
    }
    catch (err) {
        console.error("SQL server error:", err);
        res.status(500).send("Database Error");
    }
};
//# sourceMappingURL=itemController.js.map