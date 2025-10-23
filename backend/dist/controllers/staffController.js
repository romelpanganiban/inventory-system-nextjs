import * as staffService from "../services/staffService.js";
// Get item by code
export const fetchItemByCode = async (req, res) => {
    const { code } = req.params;
    if (!code) {
        return res.status(400).send("Item code is required!");
    }
    const result = await staffService.getItemByCode(code);
    if (!result.success) {
        const status = result.message === "Item not found" ? 404 : 500;
        return res.status(status).send(result.message);
    }
    return res.json(result.data);
};
//# sourceMappingURL=staffController.js.map