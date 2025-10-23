import type { Request, Response } from "express";
import * as movementService from "../services/movementService.js";

// Get all movements
export const getAllMovements = async (_req: Request, res: Response) => {
  try {
    const movements = await movementService.getAllMovements();
    res.json(movements);
    console.log(movements);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
};

// Create a new movement
export const createMovement = async (req: Request, res: Response) => {
  const {
    ItemID,
    UserID,
    MovementType,
    Quantity,
    FromLocationID,
    ToLocationID,
    remarks
  } = req.body;

  if (!ItemID || !MovementType || !Quantity || !UserID || !FromLocationID || !ToLocationID) {
    return res.status(400).send("Missing required fields");
  }

  const movement = {
    UserID,
    MovementType,
    Quantity,
    FromLocationID,
    ToLocationID,
    Remarks: remarks
  };

  const result = await movementService.createMovement(ItemID, movement);

  if (!result.success) {
    return res.status(400).json({ message: result.message, error: result.error });
  }

  return res.status(201).json({ message: result.message });
};

// Update an existing movement
export const updateMovement = async (req: Request, res: Response) => {
  const { MovementsID } = req.params;
  const {
    ItemID,
    UserID,
    Quantity,
    MovementType,
    FromLocationID,
    ToLocationID,
    Remarks
  } = req.body;

  if (
    !MovementsID ||
    !ItemID ||
    !UserID ||
    !Quantity ||
    !MovementType ||
    !FromLocationID ||
    !ToLocationID
  ) {
    return res.status(400).send("Missing required fields");
  }

  const result = await movementService.updateMovement({
    MovementID: parseInt(MovementsID, 10),
    ItemID,
    UserID,
    Quantity,
    MovementType,
    FromLocationID,
    ToLocationID,
    Remarks
  });

  if (!result.success) {
    const status = result.message === "Movement not found" ? 404 : 500;
    return res.status(status).json({ message: result.message, error: result.error });
  }

  return res.status(200).json({ message: result.message });
};