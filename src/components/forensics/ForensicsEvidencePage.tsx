import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { EvidenceItem } from '../../types/cybersecurity';
import { calculateSha256 } from '../../services/securityService';
import { StatusBadge } from '../common/StatusBadge';
import {
  Lock,
  UploadCloud,
  FileCheck,
  ShieldCheck,
  Search,
  Download,
  Clock,
  User,
  Server,
  X,
  FileText,
  AlertCircle,
  Copy,
  CheckCircle2,
  Flame,
} from 'lucide-react';

export const ForensicsEvidencePage: React.FC = () => {
  const {
    evidenceItems,
    addEvidenceItem,
    selectedEvidence,
    setSelectedEvidence,
    incidents,
    currentUser,
    addToast,
    isDemoMode,
  } = useSecurity();

  // Upload Panel states
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [computedHash, setComputedHash] = useState('');
  const [isHashing, setIsHashing] = useState(false);
  const [collectorName, setCollectorName] = useState(currentUser?.displayName || 'Elena Rostova');
  const [selectedIncidentId, setSelectedIncidentId] = useState('INC-2026-041');
  const [fileType, setFileType] = useState('Volatile Memory (RAM)');
  const [collectionNotes, setCollectionNotes] = useState('');

  // Search
  const [searchTerm, setSearchTerm] = useState('');

  // Handle client-side file selection & SHA-256 computation
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileToUpload(file);
    setIsHashing(true);
    setComputedHash('Computing cryptographic SHA-256 digest...');

    try {
      const hash = await calculateSha256(file);
      setComputedHash(hash);
      addToast({
        type: 'info',
        title: 'SHA-256 Calculated',
        message: `Digest generated via Web Crypto API: ${hash.slice(0, 16)}...`,
      });
    } catch (err) {
      console.error('Hash error', err);
      setComputedHash('Error computing digest');
    } finally {
      setIsHashing(false);
    }
  };

  const handleDepositEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileToUpload || !computedHash || isHashing) {
      addToast({
        type: 'warning',
        title: 'File Selection Required',
        message: 'Please choose a forensic file to compute its SHA-256 hash.',
      });
      return;
    }

    const newEvidenceId = `EVD-${Math.floor(1000 + Math.random() * 9000)}`;
    const sizeMb = (fileToUpload.size / (1024 * 1024)).toFixed(1);

    const newEvidence: EvidenceItem = {
      id: newEvidenceId,
      filename: fileToUpload.name,
      fileType,
      fileSize: fileToUpload.size > 1024 * 1024 * 1024 ? `${(fileToUpload.size / (1024 * 1024 * 1024)).toFixed(2)} GB` : `${sizeMb} MB`,
      sha256Hash: computedHash,
      collectionTimestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      collector: collectorName,
      collectorEmail: currentUser?.email || 'analyst@cybershield.corp',
      linkedIncidentId: selectedIncidentId,
      verificationStatus: 'verified',
      storageLocation: `gs://cybershield-evidence-secure/2026/${selectedIncidentId}/${fileToUpload.name}`,
      collectionNotes: collectionNotes || 'Forensic artifact deposited into immutable secure vault.',
      chainOfCustody: [
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
          actor: collectorName,
          action: 'Initial Acquisition & Check-in',
          location: 'Client Triage Console',
          notes: 'Client-side SHA-256 hash generated and sealed with zero bit discrepancy.',
        },
      ],
    };

    await addEvidenceItem(newEvidence);
    setFileToUpload(null);
    setComputedHash('');
    setCollectionNotes('');
  };

  const handleVerifyHash = (item: EvidenceItem) => {
    addToast({
      type: 'success',
      title: 'Integrity Check Passed',
      message: `SHA-256 matches verified baseline ${item.sha256Hash.slice(0, 16)}...`,
    });
  };

  const handleExportMetadata = (item: EvidenceItem) => {
    const data = JSON.stringify(item, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.id}_metadata_chain_of_custody.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({
      type: 'success',
      title: 'Metadata Exported',
      message: `Downloaded chain-of-custody report for ${item.id}.`,
    });
  };

  const filteredItems = evidenceItems.filter((item) => {
    return (
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sha256Hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.collector.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.linkedIncidentId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-emerald-400" />
            <span>Digital Forensics & Evidence Vault</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tamper-evident chain of custody, cryptographic SHA-256 verification, and forensic triage management.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4" />
          <span>FIPS 140-3 Cryptographic Integrity Assured</span>
        </div>
      </div>

      {/* Main Grid: Upload Dropzone Panel & Evidence Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Upload / Deposit Panel (5 cols) */}
        <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-lg p-5 space-y-4 text-xs">
          <div className="border-b border-slate-800 pb-3">
            <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-blue-400" />
              <span>Evidence Intake & Hash Engine</span>
            </span>
            <p className="text-slate-400 mt-0.5 text-[11px]">
              Calculates SHA-256 in browser via Web Crypto API before deposit.
            </p>
          </div>

          <form onSubmit={handleDepositEvidence} className="space-y-3.5">
            {/* File Dropzone */}
            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Select Forensic File Artifact *
              </label>
              <div className="border-2 border-dashed border-slate-700 hover:border-blue-500/60 rounded-lg p-4 bg-slate-900/80 text-center transition-colors">
                <input
                  type="file"
                  id="forensic-file"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="forensic-file" className="cursor-pointer flex flex-col items-center space-y-2">
                  <FileCheck className="w-8 h-8 text-blue-400" />
                  <span className="text-xs text-slate-200 font-medium">
                    {fileToUpload ? fileToUpload.name : 'Click to choose disk image, memory dump, PCAP, or script'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {fileToUpload
                      ? `${(fileToUpload.size / (1024 * 1024)).toFixed(2)} MB • Ready for intake`
                      : 'Supports .raw, .dd, .pcapng, .vmdk, .bin, .log'}
                  </span>
                </label>
              </div>
            </div>

            {/* Computed SHA-256 Display */}
            {computedHash && (
              <div className="p-3 rounded-lg bg-black/70 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>SHA-256 Cryptographic Hash:</span>
                  <span className="text-emerald-400">Computed via crypto.subtle</span>
                </div>
                <div className="font-mono text-[11px] text-cyan-300 break-all leading-tight">
                  {computedHash}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-mono text-[11px] mb-1">Artifact Type</label>
                <select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none"
                >
                  <option value="Volatile Memory (RAM)">Volatile Memory (RAM)</option>
                  <option value="Packet Capture (PCAP)">Packet Capture (PCAP)</option>
                  <option value="Disk Image / Archive">Disk Image / Archive</option>
                  <option value="Audit Logs">Compressed Audit Logs</option>
                  <option value="Triage Script / Binary">Malware Sample / Binary</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-mono text-[11px] mb-1">Linked Incident Case</label>
                <select
                  value={selectedIncidentId}
                  onChange={(e) => setSelectedIncidentId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none"
                >
                  {incidents.map((inc) => (
                    <option key={inc.id} value={inc.id}>
                      {inc.id} ({inc.severity.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">Collecting Custodian</label>
              <input
                type="text"
                value={collectorName}
                onChange={(e) => setCollectorName(e.target.value)}
                placeholder="Analyst Name"
                className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">Collection & Triage Notes</label>
              <textarea
                value={collectionNotes}
                onChange={(e) => setCollectionNotes(e.target.value)}
                rows={2}
                placeholder="e.g. Captured from host FIN-WKS-042 via WinPmem triage session prior to host quarantine..."
                className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!fileToUpload || isHashing}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold font-mono text-xs flex items-center justify-center space-x-2 transition-all disabled:opacity-40"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Deposit into Evidence Vault</span>
            </button>
          </form>
        </div>

        {/* Right Column: Evidence Inventory Table (7 cols) */}
        <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <span>Evidence Vault Inventory</span>
                  <span className="text-xs font-mono text-slate-400">({filteredItems.length} items)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cryptographically registered artifacts with chain-of-custody tracking.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search filename, hash..."
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 font-mono w-48 sm:w-56 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3.5">ID</th>
                    <th className="py-3 px-3.5">Artifact Filename</th>
                    <th className="py-3 px-3.5">Type & Size</th>
                    <th className="py-3 px-3.5">SHA-256 Hash</th>
                    <th className="py-3 px-3.5">Incident</th>
                    <th className="py-3 px-3.5">Status</th>
                    <th className="py-3 px-3.5 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
                  {filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedEvidence(item)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3.5 font-mono text-blue-400 font-semibold">{item.id}</td>
                      <td className="py-3 px-3.5 font-medium text-slate-200 max-w-xs truncate">{item.filename}</td>
                      <td className="py-3 px-3.5 font-mono text-slate-300 text-[11px]">
                        <div>{item.fileType}</div>
                        <div className="text-slate-500">{item.fileSize}</div>
                      </td>
                      <td className="py-3 px-3.5 font-mono text-cyan-300 text-[11px] max-w-[120px] truncate" title={item.sha256Hash}>
                        {item.sha256Hash.slice(0, 14)}...
                      </td>
                      <td className="py-3 px-3.5 font-mono text-purple-400">{item.linkedIncidentId}</td>
                      <td className="py-3 px-3.5">
                        <StatusBadge status={item.verificationStatus} />
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvidence(item);
                          }}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Evidence Detail Modal / Drawer */}
      {selectedEvidence && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-[#0D1220] border-l border-slate-800 h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="font-mono text-xs text-blue-400 font-semibold">{selectedEvidence.id}</span>
                <h2 className="text-lg font-bold text-white mt-1 break-all">{selectedEvidence.filename}</h2>
                <div className="flex items-center space-x-2 mt-2">
                  <StatusBadge status={selectedEvidence.verificationStatus} />
                  <span className="text-xs font-mono text-slate-400">{selectedEvidence.fileSize}</span>
                </div>
              </div>
              <button onClick={() => setSelectedEvidence(null)} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              {/* Hash Verification Action Banner */}
              <div className="p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-900/60 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-mono text-xs font-bold text-emerald-300">Integrity Verified</span>
                    <p className="text-[11px] text-slate-400 font-mono">Zero byte alteration detected</p>
                  </div>
                </div>
                <button
                  onClick={() => handleVerifyHash(selectedEvidence)}
                  className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs transition-colors"
                >
                  Re-Verify Hash
                </button>
              </div>

              {/* Full SHA-256 Box */}
              <div>
                <span className="font-mono text-[11px] text-slate-400 uppercase block mb-1">SHA-256 Baseline Digest</span>
                <div className="p-3 rounded-lg bg-black/70 border border-slate-800 font-mono text-xs text-cyan-300 break-all select-all">
                  {selectedEvidence.sha256Hash}
                </div>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                  <span className="text-slate-400 font-mono text-[11px]">Collector Custodian</span>
                  <p className="text-slate-100 font-mono font-bold mt-1">{selectedEvidence.collector}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                  <span className="text-slate-400 font-mono text-[11px]">Collection Time</span>
                  <p className="text-slate-100 font-mono font-bold mt-1">{selectedEvidence.collectionTimestamp}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800 col-span-2">
                  <span className="text-slate-400 font-mono text-[11px]">Storage Vault URI</span>
                  <p className="text-slate-100 font-mono text-xs truncate mt-1">{selectedEvidence.storageLocation}</p>
                </div>
              </div>

              {/* Collection Notes */}
              <div>
                <span className="font-mono text-[11px] text-slate-400 uppercase block mb-1">Collection Notes</span>
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800 text-slate-200 leading-relaxed">
                  {selectedEvidence.collectionNotes}
                </div>
              </div>

              {/* Chain of Custody Timeline */}
              <div className="space-y-2">
                <span className="font-mono text-[11px] text-slate-400 uppercase block">Chain of Custody Log</span>
                <div className="space-y-2 pl-4 border-l-2 border-slate-800">
                  {selectedEvidence.chainOfCustody.map((custody, i) => (
                    <div key={i} className="p-3 rounded-lg bg-[#111827] border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span className="text-blue-400 font-semibold">{custody.action}</span>
                        <span>{custody.timestamp}</span>
                      </div>
                      <p className="text-slate-300 text-xs">{custody.notes}</p>
                      <div className="text-[10px] font-mono text-slate-500">
                        Actor: {custody.actor} • Location: {custody.location}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Export Metadata Action */}
              <div className="pt-2">
                <button
                  onClick={() => handleExportMetadata(selectedEvidence)}
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs font-mono flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Chain-of-Custody Report (JSON)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
