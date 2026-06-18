import Scanner from './components/Scanner';

export default function Home() {
  return (
    <main className="min-h-screen p-4 md:p-12 flex flex-col items-center justify-center bg-black selection:bg-cyber-green selection:text-black">
      {/* Matrix Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold tracking-wider text-cyber-green uppercase mb-2">
          CyberScout AI
        </h1>
        <p className="text-xs text-cyber-green/60 tracking-widest font-mono">
          SECURE PERIMETER // COGNITIVE ANOMALY DETECTION
        </p>
      </div>

      <div className="mb-6">
        <a href="/breach" className="text-xs font-mono border border-cyber-green/40 bg-cyber-green/5 text-cyber-green px-4 py-2 rounded hover:bg-cyber-green hover:text-black transition-all shadow-[0_0_10px_rgba(0,255,65,0.05)]">
          [Go_To_OSINT_Breach_Assistant] &gt;&gt;
        </a>
      </div>

      {/* Scanner Section */}
      <Scanner />
    </main>
  );
}