import dbConfig from "../config/dbConfig.js";

export interface Items {
    ItemID: number;
    ItemCode: string;
    ItemName: string;
    Quantity: number;
    CreatedAt: Date;
    CategoryID: number;
    LocationID: number;
}

export interface ItemUpdatePayload {
  ItemCode: string;
  ItemName: string;
  Quantity: number;
  CategoryID: number;
  LocationID: number;
}
