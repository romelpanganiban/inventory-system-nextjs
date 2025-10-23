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
//# sourceMappingURL=Items.d.ts.map