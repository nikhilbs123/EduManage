
import { NavLink } from "react-router-dom";
import { FileText } from "lucide-react";
import { Megaphone } from "lucide-react";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Settings,
  BookOpen,
  ClipboardCheck
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <GraduationCap size={32} />
        <span>EduManage</span>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        <NavLink to="/" end>
          <LayoutDashboard size={19} />
          Dashboard
        </NavLink>

        <NavLink to="/students">
          <Users size={19} />
          Students
        </NavLink>

        <NavLink to="/attendance">
          <ClipboardCheck size={19} />
          Attendance
        </NavLink>

        <NavLink to="/departments">
          <BookOpen size={19} />
          Departments
        </NavLink>
        <NavLink to="/marks">
  <FileText size={19} />
  Marks & Results
</NavLink>
<NavLink to="/notices">
  <Megaphone size={19} />
  Notice Board
</NavLink>

      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings">
          <Settings size={19} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
