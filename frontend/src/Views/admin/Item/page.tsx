import React, { useState, useEffect } from "react";
import type { Column } from "../../../Components/Table/Table";
import Table from "../../../Components/Table/Table";
import Button from "../../../Components/Button/Button";
import Modal from "../../../Components/Modal/Modal";
import { FaEdit, FaQrcode, FaTrash } from "react-icons/fa";
import { QRCodeCanvas } from "qrcode.react";

type Category = {
  CategoryID: number;
  CategoryName: string;
};

type Location = {
  LocationID: number;
  LocationName: string;
};
type Item = {
    ItemID: number;
    ItemCode: string;
    ItemName: string;
    Quantity: number;
    CreatedAt: string;
    CategoryID: number;
    LocationID: number;
};

const initialNewItem: Omit<Item, "ItemID" | "CreatedAt"> = {
    ItemCode: "",
    ItemName: "",
    Quantity: 0,
    CategoryID: 0,
    LocationID: 0,
};


 const API_BASE = "http://localhost:8088/api";
//const API_BASE = "http://172.26.220.59:5000";

const page = () => {
    const [data, setData] = useState<Item[]>([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [rowPerPage, setRowPerPage] = useState(10);
    const [loading, setLoading] = useState(false);

    //modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newItem, setNewItem] = useState(initialNewItem);
    const [editItemID, setEditItemID] = useState<number | null>(null);

 
const [categories, setCategories] = useState<Category[]>([]);
const [locations, setLocations] = useState<Location[]>([]);


    //QR
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);

    // Fetch items from backend
    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/items`);
            const items = await res.json();
            setData(
                items.map((item: Item) => ({
                    ...item,
                    CreatedAt: new Date(item.CreatedAt).toLocaleString(),
                }))
            );
        } catch (err) {
            console.error("Error fetching items:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
        fetch(`${API_BASE}/Categories`).then(res => res.json()).then(setCategories);
        fetch(`${API_BASE}/Locations`).then(res => res.json()).then(setLocations);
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

    // Modal handlers
    const openModal = () => {
        setNewItem(initialNewItem);
        setEditItemID(null);
        setIsModalOpen(true);
    };
    const openEditModal = (item: Item) => {
        setNewItem({
            ItemCode: item.ItemCode,
            ItemName: item.ItemName,
            Quantity: item.Quantity,
            CategoryID: item.CategoryID,
            LocationID: item.LocationID,
        });
        setEditItemID(item.ItemID);
        setIsModalOpen(true);
    };
    const closeModal = () => {
        setIsModalOpen(false);
        setEditItemID(null);
    };

    const openQrModal = (item: Item) => {
        setSelectedItem(item);
        setQrModalOpen(true);
    }

    const closeQrModal = () =>{
        setQrModalOpen(false);
        setSelectedItem(null);
    }

    const handleQR = (item: Item) => {
        console.log("Generate QR for:", item.ItemCode);
        openQrModal(item);
    }

    const downloadQr = () => {
        const canvas = document.querySelector("canvas") as HTMLCanvasElement | null;

        if(canvas) {
            const pngUrl = canvas
            .toDataURL("image/png")
            .replace("image/png", "image/octet-stream");

            const link = document.createElement("a");
            link.href = pngUrl;
            link.download = `${selectedItem?.ItemCode || "qr-code"}.png`;
            link.click();    
        }
    };

    const printQr = () => {
        const canvas = document.getElementById("dl-qr") as HTMLCanvasElement | null;
        
        if(!canvas) {
            console.error("QR canvas not found")
            return
        }

        const dataUrl = canvas.toDataURL("img/png");
        const printWin = window.open("","_blank", "width=400, height=400");     
        if(!printWin) return;
        printWin.document.open();
        printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print QR Code</title>
            <style>
            body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
            img { width: 400px; height: 400px; }
            </style>
        </head>
            <body style="item-center">
                <img src="${dataUrl}" />
            </body>
        </hmtl>
        `); 
          printWin.document.close();

          printWin.onload = () => {
            printWin.focus();
            printWin.print();
            printWin.close();
          }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewItem((prev) => ({
            ...prev,
            [name]: name === "Quantity" || name === "CategoryID" || name === "LocationID" ? Number(value) : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editItemID !== null) {
                // Update item
                await fetch(`${API_BASE}/Items/${editItemID}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newItem),
                });
            } else {
                // Add item
                await fetch(`${API_BASE}/Items`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newItem),
                });
            }
            await fetchItems();
            closeModal();
        } catch {
            alert("Error saving item");
        } finally {
            setLoading(false);
        }
    };

  

    const handleDelete = async (itemID: number) => {
        if (window.confirm("Are you sure you want to delete this item?")) {
            setLoading(true);
            try {
                await fetch(`${API_BASE}/Items/${itemID}`, { method: "DELETE" });
                await fetchItems();
            } catch {
                alert("Error deleting item");
            } finally {
                setLoading(false);
            }
        }
    };

    const columns: Column<Item>[] = [
        { header: "ID", accessor: "ItemID" },
        { header: "Code", accessor: "ItemCode" },
        { header: "Name", accessor: "ItemName" },
        { header: "Quantity", accessor: "Quantity" }, 
        { header: "Created At", accessor: "CreatedAt" },
        { header: "Category", accessor: "CategoryName" },
        { header: "Location", accessor: "LocationName" },
        {
            header: "Action",
            accessor: "action",
            render: (_, row) => (
                <div className="flex gap-2">
                    <button
                        title="QR Code"
                        className="text-green-600 hover:text-green-800"
                        onClick={() => handleQR(row)}
                    >
                        <FaQrcode />
                    </button>
                    <button
                        title="Edit"
                        className="text-blue-600 hover:text-blue-800"
                        onClick={() => openEditModal(row)}
                    >
                        <FaEdit />
                    </button>
                    <button
                        title="Delete"
                        className="text-red-600 hover:text-red-800"
                        onClick={() => handleDelete(row.ItemID)}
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
                    Add item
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
            <div className="flex justify-between item-center mt-4">
                <p className="text-sm text-gray-600">
                    Showing {filteredData.length === 0 ? 0 : start + 1} to{" "}
                    {Math.min(start + rowPerPage, filteredData.length)} of {filteredData.length}
                </p>
                <div className="flex gap-2">
                    <Button variant="secondary" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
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

            <Modal isOpen={isModalOpen} onClose={closeModal} title={editItemID ? "Edit Item" : "Add Item"}>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <input
                        name="ItemCode"
                        value={newItem.ItemCode}
                        onChange={handleChange}
                        placeholder="Item Code"
                        required
                        className="border px-2 py-1 rounded"
                    />
                    <input
                        name="ItemName"
                        value={newItem.ItemName}
                        onChange={handleChange}
                        placeholder="Item Name"
                        required
                        className="border px-2 py-1 rounded"
                    />
                    <input
                        name="Quantity"
                        type="number"
                        value={newItem.Quantity}
                        onChange={handleChange}
                        placeholder="Quantity"
                        required
                        className="border px-2 py-1 rounded"
                    />
                    <select
                    name="CategoryID"
                    value={newItem.CategoryID}
                    onChange={handleChange}
                    required
                    className="border px-2 py-1 rounded"
                    >
                     <option value="">Select Category</option>
                     {categories.map((cat) => (
                        <option key={cat.CategoryID} value={cat.CategoryID}>
                            {cat.CategoryName}
                        </option>
                     ))}
                    </select>
                    <select
                    name="LocationID"
                    value={newItem.LocationID}
                    onChange={handleChange}
                    required
                    className="border px-2 py-1 rounded"
                    >
                     <option value="">Select Location</option>
                     {locations.map((loc) => (
                        <option key={loc.LocationID} value={loc.LocationID}>
                            {loc.LocationName}
                        </option>
                     ))}
                    </select>
                    {/* <input
                        name="CategoryID"
                        value={newItem.CategoryID}
                        onChange={handleChange}
                        placeholder="Category"
                        required
                        className="border px-2 py-1 rounded"
                    />
                       <input
                        name="LocationID"
                        value={newItem.LocationID}
                        onChange={handleChange}
                        placeholder="Location"
                        required
                        className="border px-2 py-1 rounded"
                    /> */}
                    <button
                        type="submit"
                        className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                    >
                        {editItemID ? "Save Changes" : "Add"}
                    </button>
                </form>
            </Modal>

            {qrModalOpen && selectedItem && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-80 text-center">
                        <h2 className="text-lg font-bold mb-4">
                            QR Code for {selectedItem.ItemCode}
                        </h2>
                        <QRCodeCanvas id="dl-qr" value={selectedItem.ItemCode} size={200} />
                        
                        <div className="mt-4 flex justify-center gap-3">
                            <button 
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-800" onClick={downloadQr}
                            >
                            Download
                            </button>    
                              <button 
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-800" onClick={printQr}
                            >
                            Print
                            </button>    
                        </div>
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