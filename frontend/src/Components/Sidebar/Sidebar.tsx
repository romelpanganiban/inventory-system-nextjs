import type { FC } from "react";
import "./Sidebar.css";
import SidebarItem from "./SidebarItem";
import {
  FaHome,
  FaBox,
  FaExchangeAlt,
  FaUser,
  FaBars,
  FaArrowDown,
  FaArrowUp,
} from "react-icons/fa";

type SidebarProps = {
  user: {
    userID: number;
    role: string;
  };
 isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;

};

const Sidebar: FC<SidebarProps> = ({ user,  isOpen, setIsOpen }) => {
 // const [isOpen, setIsOpen] = useState(true);
  const role = user?.role || null;
  console.log("Sidebar user:", user);
  return (
    <div className={`sidebar ${isOpen ? "Open" : "collapsed"}`}>
      <div className="sidebar-header">
        <h2>{isOpen ? "Inventory" : "INV"}</h2>
        <button className="toggle-btn" onClick={() => setIsOpen(!isOpen)}>
          <FaBars />
        </button>
      </div>

      <ul className="sidebar-menu">   
        {role === "admin" && (
          <>
          
            <SidebarItem icon={<FaHome />} label="Dashboard" to="/" isOpen={isOpen} />
            <SidebarItem icon={<FaBox />} label="Items" to="/items" isOpen={isOpen} />
            <SidebarItem icon={<FaExchangeAlt />} label="Movements" to="/movements" isOpen={isOpen} />
            <SidebarItem icon={<FaUser />} label="Users" to="/users" isOpen={isOpen} />
          </>
        )}

        {role === "staff" && (
          <>
            <SidebarItem icon={<FaArrowDown />} label="Stock-In" to="/stock-in" isOpen={isOpen} />
            <SidebarItem icon={<FaArrowUp />} label="Stock-Out / Withdraw" to="/stock-out" isOpen={isOpen} />
          </>
        )}
      </ul>
    </div>
  );
};

export default Sidebar;
