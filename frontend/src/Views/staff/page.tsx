import { useEffect } from 'react';
import Button from '../../Components/Button/Button';
import { useState } from 'react';
import axios from "axios"




 const API_BASE = "http://localhost:8088/api";
 //const API_BASE = "http://172.26.220.59:5000/api";
// const API_BASE = "/rohm-pes-inventory/api";

const page = () =>{
    const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
    //const [selectedItem, setSelectedItem] = useState<any>(null);
    const [withdrawQty, setWithdrawQty] = useState<number>(1);

    const [scannedItem, setScannedItem] = useState<any>(null);
    const [toLocationID, setToLocationID] = useState<number | null>(null);
    const [locations, setLocations] = useState<any[]>([]);
    const [remarks, setRemarks] = useState("");
    const [movementType, setMovementType] = useState("OUT");

    const [userID, setUserID] = useState<number | null>(null);
    const openModalWith = () => {
        setWithdrawModalOpen(true);
        setScannedItem(null);
        setWithdrawQty(1)
        setToLocationID(null);
    }
    
    useEffect(() => {
        const userDataString = localStorage.getItem("user");
        if (userDataString) {
        try {
            const userData = JSON.parse(userDataString);
            if (userData.userID && !isNaN(Number(userData.userID))) {
            setUserID(Number(userData.userID));
            }
        } catch (err) {
            console.error("Failed to parse user data:", err);
        }
        }
    }, []);

    useEffect(() => {
        if (withdrawModalOpen) {
        axios.get(`${API_BASE}/Locations`)
            .then(res => setLocations(res.data))
            .catch(() => alert("Failed to load locations"));
        }
    }, [withdrawModalOpen]);

    const submitWithdraw = async () => {
        
        // const userIDString = localStorage.getItem("user");
        // const userID = userIDString ? Number(userIDString) : null;
        // //const employeeNumberString = localStorage.getItem("employeeNumber");
        // //const employeeNumber = employeeNumberString ? Number(employeeNumberString) : null;
        // console.log("userID");
        // console.log("User ID:" , userID);
        // console.log("User ID:" , employeeNumber);

    //    useEffect(() => {
    //     const userDataString = localStorage.getItem("user");
    //     if (userDataString) {
    //         try {
    //         const userData = JSON.parse(userDataString);
    //         if (userData.user && !isNaN(Number(userData.user))) {
    //             setUserID(Number(userData.user));
    //         }
    //         } catch (err) {
    //         console.error("Failed to parse user data:", err);
    //         }
    //     }
    //     }, []);

        
            if (!userID) {
            alert("User ID is missing");
            return;
            }

        
        if(!scannedItem) return;
        if(!toLocationID) {
            alert("Please select a destination location");
            return;
        }
        try {
            await axios.post(`${API_BASE}/movements`, {
                ItemID: scannedItem.ItemID,
                UserID: userID,
                MovementType: movementType,
                Quantity: withdrawQty,
                FromLocationID: scannedItem.LocationID,
                ToLocationID: toLocationID,
                remarks: remarks,
            });

            alert("Item withdrawn successfully");
            setWithdrawModalOpen(false);
            setScannedItem(null);
            setWithdrawQty(1);
            setToLocationID(null);
            
        } catch (error) {
            console.error(error);
            alert("Error withdrawing item")
        }

    }

    // useEffect(()=> {
    //     if(withdrawModalOpen){
    //         axios.get(`${API_BASE}/Locations`)
    //             .then(res => setLocations(res.data))
    //             .catch(() => alert("Failed to load locations"));
                
    //     }
    // }, [withdrawModalOpen]);

    const handleQrScan = async (code: string) => {
        if (!code) return;

        try{
            const res = await axios.get(`${API_BASE}/items/by-code/${code}`);
            setScannedItem(res.data);
        }catch(err){
            alert("Item not found for code: " + code);
        }
    }

    return(
        <div>
          <div>
            <Button variant='primary' onClick={openModalWith}>Withdraw</Button>
            </div>

        {withdrawModalOpen && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                <div className="bg-white p-6 reounded-lg shadow-lg w-96">
                <h2 className="text-lg font-bold mb-4">Withdraw Item</h2>
                
                {!scannedItem ? (
                    <>
                    <div className="mb-4">
                    <label className="block text-sm mb-1"> Scan or Enter Item Code </label>
                    <input type="text" className="border p-2 w-full rounded" autoFocus onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            const val = (e.target as HTMLInputElement).value.trim();
                            handleQrScan(val);
                            (e.target as HTMLInputElement).value = "";
                        }
                    }} />
                    </div>
                    </>
                ) : (
                    <>
                    <div className="mb-3">
                        <label className="block text-sm">Item Code</label>
                        <input value={scannedItem.ItemCode} disabled className="border p-2 w-full rounded" />
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm">Item Name</label>
                        <input 
                            value={scannedItem.ItemName} disabled className="border p-2 w-full rounded" />
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm">From Location</label>
                        <input 
                            value={scannedItem.FromLocationName} disabled className="border p-2 w-full rounded" />
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm">Movement Type</label>
                        <select className="border p-2 w-full rounded"
                        value={movementType}
                        onChange={(e) => setMovementType(e.target.value)}
                        >
                            <option value="OUT">Withdraw (OUT)</option>
                            <option value="IN">Receive (IN)</option>
                            <option value="TRANSFER">Transfer</option>
                        </select>
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm">Quantity</label>
                        <input 
                            type="number"
                            min={1}
                            max={scannedItem.Quantity}
                            value={withdrawQty}
                            onChange={(e) => setWithdrawQty(Number(e.target.value))}
                            className="border p-2 w-full rounded" />
                    </div>

                     <div className="mb-3">
                        <label className="block text-sm">To Location</label>
                        <select className="border p-2 w-full rounded"
                        value={toLocationID ?? ""}
                        onChange={(e) => setToLocationID(Number(e.target.value))}
                        >
                            <option value="">Select Location</option>
                            {locations.map((loc) => (
                                <option key={loc.LocationID} value={loc.LocationID}>{loc.LocationName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="block text-sm">Remarks</label>
                        <textarea className="border p-2 w-full rounded"
                        value={remarks} 
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Enter remarks"
                        />
                    </div>
                    
                    <div className="flex justify-end gap-2">
                        <button className="px-4 py-2 bg-gray-400 rounded" onClick={() => setWithdrawModalOpen(false)}>
                            Cancel
                        </button>


                        <Button variant="danger" className="px-4 py-2 text-white rounded" onClick={submitWithdraw}>
                            Submit
                        </Button>

                    </div>

                    </>
                )}

                </div>
            </div>
        )}
        </div>
    );
};
export default page;