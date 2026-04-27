import { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, Loader2, Package } from 'lucide-react';
import { parseExcel } from '../../utils/excelParser';
import { useData } from '../../context/DataContext';
import toast from 'react-hot-toast';

export default function FileUploadZone() {
  const { dispatch } = useData();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.xlsx')) {
      toast.error('Please upload a .xlsx file only'); return;
    }
    setLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const data = await parseExcel(new Uint8Array(buffer));
      
      // Keep legacy compatibility for the dashboard
      if (!data.meta) {
        data.meta = { totalMachines: data.spares?.length || 0 };
      }
      if (!data.machines) data.machines = [];
      if (!data.maintenance) data.maintenance = [];
      
      dispatch({ type: 'SET_DATA', payload: data });
      toast.success(`✓ ${data.spares?.length || 0} spares loaded from ${file.name}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary p-6">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-dim rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileSpreadsheet size={32} className="text-blue" />
          </div>
          <h1 className="text-2xl font-semibold text-white mb-2">TPM Dashboard</h1>
          <p className="text-slate-400 text-sm">Off Highway Assembly — Allison Transmission</p>
        </div>

        <div
          onClick={() => !loading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
            ${dragging ? 'border-blue bg-blue-dim' : 'border-border hover:border-blue/50 hover:bg-secondary/50'}`}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={40} className="text-blue animate-spin" />
              <p className="text-slate-300 font-medium">Parsing Excel file...</p>
              <p className="text-slate-500 text-sm">Reading all 8 sheets</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Upload size={40} className="text-slate-500" />
              <p className="text-white font-medium">Drop your Excel file here</p>
              <p className="text-slate-400 text-sm">or click to browse</p>
              <span className="mt-2 px-4 py-2 bg-blue text-white text-sm rounded-lg">
                Choose .xlsx file
              </span>
            </div>
          )}
        </div>

        <input ref={inputRef} type="file" accept=".xlsx" className="hidden"
          onChange={(e) => handleFile(e.target.files[0])} />

        <div className="mt-6 bg-secondary rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Smart Parser — Accepts Any Format</p>
          <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-400">
            {[
              'No fixed sheet names required',
              'Reads column headers automatically',
              'Works with OHW Critical Spare Parts workbook',
              'Handles section headers & empty rows',
              'Deduplicates parts across multiple sheets',
            ].map(s => (
              <div key={s} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green flex-shrink-0" />
                {s}
              </div>
            ))}
          </div>
        </div>
        <p className="text-center text-xs text-slate-600 mt-4">Press Ctrl+O anytime to upload a new file</p>
        <div className="mt-6 text-center">
          <a href="/spares" className="inline-flex items-center gap-2 px-4 py-2 bg-secondary border border-border hover:border-blue text-sm text-slate-300 hover:text-white rounded-xl transition-all">
            <Package size={16} className="text-blue" />
            Go to Search Spares
          </a>
        </div>
      </div>
    </div>
  );
}
