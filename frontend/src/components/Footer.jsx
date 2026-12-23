import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid md:grid-cols-3 gap-6 text-sm">
        <div>
          <div className="flex items-center gap-2 text-white font-bold mb-2">
            <Shield className="w-4 h-4 text-amber-400" />
            VeerSetu — Ex-Servicemen Transition Portal
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Helping Indian Armed Forces veterans translate military trades into NCVET/NSQF civilian qualifications, find official DGR resettlement training, and connect safely with verified employers.
          </p>
        </div>
        <div>
          <div className="text-white font-semibold mb-2 text-xs uppercase tracking-wider">Official Reference Portals</div>
          <ul className="space-y-1 text-xs">
            <li><a href="https://dgrindia.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">Directorate General Resettlement (DGR)</a></li>
            <li><a href="https://desw.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">Dept. of Ex-Servicemen Welfare (DESW)</a></li>
            <li><a href="https://ncvet.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">NCVET Punah Sthapan (NSQF Defence)</a></li>
            <li><a href="https://www.echs.gov.in/advertisement.php" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">ECHS Polyclinic Vacancies</a></li>
          </ul>
        </div>
        <div>
          <div className="text-white font-semibold mb-2 text-xs uppercase tracking-wider">Portal Navigation</div>
          <div className="flex flex-wrap gap-3 text-xs">
            <Link to="/skill-mapper" className="hover:text-amber-300">Skill Mapper</Link>
            <Link to="/training" className="hover:text-amber-300">Training Programs</Link>
            <Link to="/jobs" className="hover:text-amber-300">Job Board</Link>
            <Link to="/login" className="hover:text-amber-300">Veteran / Employer Login</Link>
            <Link to="/admin/login" className="hover:text-amber-300">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
