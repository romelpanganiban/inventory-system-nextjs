import type { FC, ReactNode } from "react";
import { Link } from "react-router-dom";
//import "./SidebarItem.css"; // Optional: for styling

type SidebarItemProps = {
  icon: ReactNode;
  label: string;
  to: string;
  isOpen: boolean;
};

const SidebarItem: FC<SidebarItemProps> = ({ icon, label, to, isOpen }) => {
  return (
    <li className="sidebar-item">
      <Link to={to} className="sidebar-link">
        <span className="icon">{icon}</span>
        {isOpen && <span className="label">{label}</span>}
      </Link>
    </li>
  );
};

export default SidebarItem;

