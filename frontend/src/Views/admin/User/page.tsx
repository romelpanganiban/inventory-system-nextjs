import React from 'react';
import { useEffect, useState } from 'react';
import type { Column } from "../../../Components/Table/Table";
import Table from "../../../Components/Table/Table";
import Button from "../../../Components/Button/Button";
import Modal from "../../../Components/Modal/Modal";
import { FaEdit, FaTrash } from "react-icons/fa";

type User = {
    UserID: number;
    //UserName: string;
    Fullname: string;
    EmployeeNumber: string;
    Role: string;
    Password: string;
}

const initialNewUser: Omit<User, "UserID"> = {
    //UserName: "",
    Fullname: "",
    EmployeeNumber: "",
    Role: "",
    Password: "",
};



 const API_BASE = "http://localhost:8088/api";
//const API_BASE = "http://172.26.220.59:5000";


const page = () => {
    const [data, setData] = useState<User[]>([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [rowPerPage, setRowPerPage] = useState(10);
    const [loading, setLoading] = useState(false);


    //modal for items
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newItem, setNewItem] = useState(initialNewUser);
    //const [editItemID, setEditItemID] = useState<number | null>(null);

    //modal users
    const [editUserID, setEditUserID] = useState<number | null>(null);
    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/Users`);
            const Users = await res.json();
            setData(
                Users.map((users: User) => ({
                    ...users,
                    //CreatedAt: new Date(users.CreatedAt).toLocaleString(),
                }))
            );
        } catch (err) {
            console.error("Error fetching Users:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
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
            setNewItem(initialNewUser);
            setEditUserID(null);
            setIsModalOpen(true);
        };
        const openEditModal = (user: User) => {
            setNewItem({
                //UserName: user.UserName,
                Fullname: user.Fullname,
                EmployeeNumber: user.EmployeeNumber,
                Role: user.Role,
                Password: user.Password,
            });
            setEditUserID(user.UserID);
            setIsModalOpen(true);
        };
        const closeModal = () => {
            setIsModalOpen(false);
            setEditUserID(null);
        };
    
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            setNewItem((prev) => ({
                ...prev,
                [name]: name === "EmployeeNumber" ? Number(value) : value,
            }));
        };
        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            setLoading(true);
            try {
                if (editUserID !== null) {
                    // Update item
                    await fetch(`${API_BASE}/Users/${editUserID}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(newItem),
                    });
                } else {
                    // Add item
                    await fetch(`${API_BASE}/Users`, {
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
    const handleDelete = async (UserID: number) => {
        if (window.confirm("Are you sure you want to delete this item?")) {
            setLoading(true);
            try {
                await fetch(`${API_BASE}/users/${UserID}`, { method: "DELETE" });
                await fetchItems();
            } catch {
                alert("Error deleting item");
            } finally {
                setLoading(false);
            }
        }
    };

    const columns: Column<User>[] = [
          { header: "User ID", accessor: "UserID" },
          { header: "Full Name", accessor: "Fullname" },
          { header: "Employee Number", accessor: "EmployeeNumber" },
          { header: "Role", accessor: "Role" },   
          { header: "Password", accessor: "Password"},
          {
              header: "Action",
              accessor: "action",
              render: (_, row) => (
                  <div className="flex gap-2">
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
                          onClick={() => handleDelete(row.UserID)}
                      >
                          <FaTrash />
                      </button>
                  </div>
              ),
          },
      ];


      
    return(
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
        <Modal isOpen={isModalOpen} onClose={closeModal} title={editUserID ? "Edit User" : "Add User"}>
             <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <input
                    name="Fullname"
                    value={newItem.Fullname}
                    onChange={handleChange}
                    placeholder="Fullname"
                    required
                    className="border px-2 py-1 rounded"
                />
                <input
                    name="EmployeeNumber"
                    type="number"
                    value={newItem.EmployeeNumber}
                    onChange={handleChange}
                    placeholder="Employee No."
                    required
                    className="border px-2 py-1 rounded"
                />
                <input
                    name="Role"
                    value={newItem.Role}
                    onChange={handleChange}
                    placeholder="Role"
                    required
                    className="border px-2 py-1 rounded"
                />
                <input
                    name="Password"
                    value={newItem.Password}
                    onChange={handleChange}
                    placeholder="Password"
                    required
                    className="border px-2 py-1 rounded"
                />
                <button
                    type="submit"
                    className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                >
                    {editUserID ? "Save Changes" : "Add"}
                </button>
            </form>
        </Modal>
    </div>
        
    );
};
export default page;