export interface Movements {
    MovementID: number;
    ItemID: number;
    UserID: number;
    TransactionID: string;
    MovementType: string;
    FromLocationID: number;
    ToLocationID: number;
    CreatedAt: Date;
    Quantity: number;
    Remarks: string;
    EmployeeNumber: number;
    ItemCode: string;
    FromLocation: string;
    ToLocation: string;
}
export interface MovementInput {
    UserID: number;
    MovementType: string;
    Quantity: number;
    FromLocationID: number;
    ToLocationID: number;
    Remarks: string;
}
//# sourceMappingURL=Movements.d.ts.map