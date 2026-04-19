"use client";

import { useEffect, useState } from "react";

export default function AdminGlobalHeaderTable() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [headers, setHeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newText, setNewText] = useState("");

  const fetchHeaders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/global-header");
      if (res.ok) {
        const data = await res.json();
        setHeaders(data.headers || []);
      }
    } catch (error) {
      console.error("Failed to fetch headers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeaders();
  }, []);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newText.trim()) return;
    setSaving(true);
    
    try {
      const res = await fetch("/api/global-header", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newText.trim(), isActive: headers.length === 0 })
      });
      if (res.ok) {
        setNewText("");
        fetchHeaders();
      } else {
        alert("Failed to add header text");
      }
    } catch (error) {
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const setAsActive = async (id: string) => {
    try {
      const res = await fetch("/api/global-header", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: true })
      });
      if (res.ok) fetchHeaders();
    } catch (error) {
      console.error(error);
    }
  };

  const disableAll = async (id: string) => {
    try {
      const res = await fetch("/api/global-header", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: false })
      });
      if (res.ok) fetchHeaders();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this header message?")) return;
    try {
      const res = await fetch(`/api/global-header?id=${id}`, {
        method: "DELETE"
      });
      if (res.ok) fetchHeaders();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-surface-light border border-border rounded-2xl overflow-hidden max-w-4xl">
      <div className="p-6 border-b border-border">
        <h2 className="text-xl font-bold font-heading mb-4">Manage Global Header</h2>
        <form onSubmit={handleAdd} className="flex gap-4">
          <input 
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="flex-1 bg-surface border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none" 
            placeholder="e.g. SUMMER SALE: FLAT 30% OFF ON ALL TEES" 
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-accent text-black rounded-xl text-sm font-bold hover:bg-accent-dark transition-colors disabled:opacity-50"
          >
            {saving ? "ADDING..." : "ADD NEW"}
          </button>
        </form>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-text-secondary">
            <tr>
              <th className="px-6 py-4 font-medium">Header Text</th>
              <th className="px-6 py-4 font-medium w-32">Status</th>
              <th className="px-6 py-4 font-medium text-right w-48">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {headers.map((header) => (
              <tr key={header._id} className="hover:bg-surface-lighter transition-colors">
                <td className="px-6 py-4 font-medium">
                  {header.text}
                </td>
                <td className="px-6 py-4 text-center">
                  {header.isActive ? (
                    <span className="px-2 py-1 rounded text-[10px] font-bold uppercase bg-success/20 text-success inline-block whitespace-nowrap">
                      Currently Active
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded text-[10px] font-bold uppercase bg-surface-lighter text-text-muted inline-block whitespace-nowrap">
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {header.isActive ? (
                    <button
                      onClick={() => disableAll(header._id)}
                      className="text-text-muted hover:text-white mr-4 text-xs font-bold transition-colors"
                    >
                      DEACTIVATE
                    </button>
                  ) : (
                    <button
                      onClick={() => setAsActive(header._id)}
                      className="text-success hover:underline mr-4 text-xs font-bold transition-colors"
                    >
                      MAKE ACTIVE
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(header._id)}
                    className="text-danger hover:underline text-xs font-bold transition-colors"
                  >
                    DELETE
                  </button>
                </td>
              </tr>
            ))}
            {headers.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-text-muted">
                  No promo texts configured.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
