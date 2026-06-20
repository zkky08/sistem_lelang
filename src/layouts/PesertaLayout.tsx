import React, { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store'; // assuming correct path, wait let's use Redux path
import { logout } from '../redux/slices/authSlice';
import { LayoutDashboard, Store, History, Trophy, User, LogOut } from 'lucide-react';
import logoSilelang from '../assets/images/logo_lelang.jpg';

export default function PesertaLayout() {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/peserta', exact: true, icon: LayoutDashboard },
    { name: 'Katalog Barang', path: '/peserta/barang', exact: false, icon: Store },
    { name: 'Riwayat Penawaran', path: '/peserta/riwayat', exact: false, icon: History },
    { name: 'Barang Dimenangkan', path: '/peserta/pemenang', exact: false, icon: Trophy },
    { name: 'Profil', path: '/peserta/profil', exact: false, icon: User },
  ];

  useEffect(() => {
    const currentItem = navItems.find(item => {
      return item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
    });
    const pageName = currentItem ? currentItem.name : 'Peserta';
    document.title = `${pageName} - SILELANG`;
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="bg-slate-50 text-slate-900 font-sans h-screen w-full flex overflow-hidden">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-100 flex flex-col">
          <div className="flex items-center gap-3">
            <img src={logoSilelang} alt="Logo SILELANG" className="h-8 w-auto object-contain" />
            <h1 className="text-xl font-black tracking-tight text-slate-800 leading-tight">SILELANG</h1>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mt-2">Sistem Informasi Lelang Barang Sitaan</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact 
                ? location.pathname === item.path 
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-slate-600 hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-slate-100 mt-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center text-slate-600 font-bold uppercase overflow-hidden">
              {user?.nama?.[0] || 'P'}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">{user?.nama}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 rounded-lg text-xs font-bold transition cursor-pointer">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
