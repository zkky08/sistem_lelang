import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { UserCircle } from 'lucide-react';

export default function Profil() {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Profil Saya</h2>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto w-full max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center flex flex-col items-center">
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-6">
            <UserCircle className="w-16 h-16" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-1">{user?.nama}</h3>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mb-8">{user?.role}</p>

          <div className="w-full text-left space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Email</p>
              <p className="text-sm text-slate-800 font-medium">{user?.email}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Nomor Handphone</p>
                <p className="text-sm text-slate-800 font-medium">{user?.no_hp || '-'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Alamat</p>
                <p className="text-sm text-slate-800 font-medium">{user?.alamat || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
