import React, { useState, useEffect } from "react";
import Modal from "../../../Components/Modal/Modal";
import Table from "../../../Components/Table/Table";
import Button from "../../../Components/Button/Button";
import { FaEdit,  FaTrash, FaQrcode} from "react-icons/fa";
import { QRCodeCanvas } from "qrcode.react";

type Movement = {
    MovementID: number;
    ItemID: number;
    UserID: number;
    TransactionID: string;
    MovementType: string;
    FromLocationID: number;
    ToLocationID: number;
    CreatedAt: string;
    Quantity: number;

    //Para sa JOIN
    EmployeeNumber: number;
    ItemCode: string;
    FromLocation: string;
    ToLocation: string;

};

const initialMovement: Omit<Movement, "MovementID" | "EmployeeNumber" | "ItemCode" | "FromLocation" | "ToLocation" | "TransactionID" | "CreatedAt"> = {
    ItemID: 0,
    UserID: 0,
    MovementType: "IN",
    FromLocationID: 0,
    ToLocationID: 0,
    Quantity: 0,
};
 const API_BASE = "http://localhost:8088/api";
// const API_BASE = "http://172.26.220.59:5000/api";
//const API_BASE = "http://172.26.220.59:5000";



const page = () => {
    const [data, setData] = useState<Movement[]>([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [rowPerPage, setRowPerPage] = useState(10);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newMovement, setNewMovement] = useState(initialMovement);
    const [editID, setEditID] = useState<number | null>(null);

     //QR
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Movement | null>(null);

    const fetchMovements = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/movements`);
            const movements = await res.json();
            setData(
                movements.map((m: Movement) => ({
                    ...m,
                    CreatedAt: new Date(m.CreatedAt).toLocaleString(),
                }))
            );
        } catch (err) {
            console.error("Error fetching movements:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovements();
    }, []);

    const filteredData = data.filter((row) =>
        Object.values(row)
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const start = (page - 1) * rowPerPage;
    const paginatedData = filteredData.slice(start, start + rowPerPage);
    const totalPages = Math.ceil(filteredData.length / rowPerPage);

    const openModal = () => {
        setNewMovement(initialMovement);
        setEditID(null);
        setIsModalOpen(true);
    };

    const openEditModal = (movement: Movement) => {
        setNewMovement({
            ItemID: movement.ItemID,
            UserID: movement.UserID,
            MovementType: movement.MovementType,
            FromLocationID: movement.FromLocationID,
            ToLocationID: movement.ToLocationID,
            Quantity: movement.Quantity,
        });
        setEditID(movement.MovementID);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditID(null);
    };
    

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewMovement((prev) => ({
            ...prev,
            [name]: ["Quantity", "ItemID", "UserID"].includes(name) ? Number(value) : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const method = editID ? "PUT" : "POST";
            const url = editID ? `${API_BASE}/movements/${editID}` : `${API_BASE}/movements`;

            await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newMovement),
            });

            await fetchMovements();
            closeModal();
        } catch {
            alert("Error saving movement");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (MovementID: number) => {
        if (window.confirm("Are you sure you want to delete this item?")) {
            setLoading(true);
            try {
                await fetch(`${API_BASE}/movements/${MovementID}`, { method: "DELETE" });
                await fetchMovements();
            } catch {
                alert("Error deleting item");
            } finally {
                setLoading(false);
            }
        }
    };

    const openQrModal = (movement: Movement) => {
        setSelectedItem(movement);
        setQrModalOpen(true);
    }

    const closeQrModal = () =>{
        setQrModalOpen(false);
        setSelectedItem(null);
    }

     const handleQR = (movement: Movement) => {
        console.log("Generate QR for:", movement.ItemCode + " "+ movement.TransactionID);
        openQrModal(movement);
    }
    const columns = [
        { header: "ID", accessor: "MovementID" },
        { header: "Item Code", accessor: "ItemCode" },
        { header: "Employee NO.", accessor: "EmployeeNumber" },
        { header: "Transaction ID", accessor: "TransactionID"},
        { header: "Type", accessor: "MovementType" },
        { header: "From", accessor: "FromLocation" },
        { header: "To", accessor: "ToLocation" },
        { header: "Created At", accessor: "CreatedAt" },
        { header: "Qty", accessor: "Quantity" },
        {    
            header: "Action",
            accessor: "action",
            render: (_: unknown, row: Movement) => (
                <div className="flex space-x-2">
                     <button
                        title="QR Code"
                        className="text-green-600 hover:text-green-800"
                        onClick={() => handleQR(row)}
                    >
                        <FaQrcode />
                    </button>
                    <button
                        onClick={() => openEditModal(row)}
                        title="Edit"
                        className="text-blue-600 hover:text-blue-800"
                    >
                        <FaEdit />
                    </button>
                    <button
                        onClick={() => handleDelete(row.MovementID)}
                        title="Delete"
                        className="text-red-600 hover:text-red-800"
                    >
                        <FaTrash />
                    </button>
                </div>
            ),
        },
    ];

    return (
         <div className="p-6 mt-4" style={{marginTop: "100px"}}>
            <div className="flex justify-between items-center mb-4">
                <input
                    type="text"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    className="border rounded-lg px-3 py-2 w-64"
                />
                <Button variant="primary" onClick={openModal}>
                    Add Movement
                </Button>
            </div>

            <label>
                Show{" "}
                <select value={rowPerPage} onChange={(e) => setRowPerPage(Number(e.target.value))}>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                </select>{" "}
                entries
            </label>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <Table columns={columns} data={paginatedData} />
            )}

            <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-gray-600">
                    Showing {filteredData.length === 0 ? 0 : start + 1} to{" "}
                    {Math.min(start + rowPerPage, filteredData.length)} of {filteredData.length}
                </p>
                <div className="flex gap-2">
                    <Button
                        variant="secondary"
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                    >
                        Prev
                    </Button>
                    <Button
                        variant="secondary"
                        disabled={page === totalPages || totalPages === 0}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        Next
                    </Button>
                </div>
            </div>


            <Modal isOpen={isModalOpen} onClose={closeModal} title={editID ? "Edit Movement" : "Add Movement"}>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <input
                        name="ItemID"
                        type="number"
                        value={newMovement.ItemID}
                        onChange={handleChange}
                        placeholder="Item ID"
                        required
                        className="border px-2 py-1 rounded"
                    />
                    <input
                        name="UserID"
                        type="number"
                        value={newMovement.UserID}
                        onChange={handleChange}
                        placeholder="User ID"
                        required
                        className="border px-2 py-1 rounded"
                    />
                    <select
                        name="MovementType"
                        value={newMovement.MovementType}
                        onChange={handleChange}
                        required
                        className="border px-2 py-1 rounded"
                    >
                        <option value="IN">IN</option>
                        <option value="OUT">OUT</option>
                        <option value="TRANSFER">TRANSFER</option>
                    </select>
                    <input
                        name="Quantity"
                        type="number"
                        value={newMovement.Quantity}
                        onChange={handleChange}
                        placeholder="Quantity"
                        required
                        className="border px-2 py-1 rounded"
                    />
                    <input
                        name="FromLocation"
                        value={newMovement.FromLocationID}
                        onChange={handleChange}
                        placeholder="From Location"
                        className="border px-2 py-1 rounded"
                    />
                    <input
                        name="ToLocation"
                        value={newMovement.ToLocationID}
                        onChange={handleChange}
                        placeholder="To Location"
                        className="border px-2 py-1 rounded"
                    />

                    <button
                        type="submit"
                        className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                    >
                        {editID ? "Save Changes" : "Add"}
                    </button>
                </form>
            </Modal>
            {qrModalOpen && selectedItem && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-80 text-center">
                        <h2 className="text-lg font-bold mb-4">
                            QR Code for {selectedItem.ItemCode}
                        </h2>
                        <QRCodeCanvas value={selectedItem.ItemCode + "-" + selectedItem.TransactionID} size={200} />

                        <button
                            className="mt-5 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800" onClick={closeQrModal}
                        >
                            close
                        </button>

                    </div>
                </div>
            )}
        </div>
    );
};

export default page;
