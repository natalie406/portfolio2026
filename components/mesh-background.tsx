"use client"

export function MeshBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base dark background */}
      <div className="absolute inset-0 bg-background" />
      
      {/* Animated mesh gradient orbs */}
      <div 
        className="float-animation absolute -left-1/4 -top-1/4 h-[60vh] w-[60vh] rounded-full opacity-[0.03]"
        style={{
          background: 'radial-gradient(circle, oklch(0.6 0.15 250) 0%, transparent 70%)',
        }}
      />
      <div 
        className="float-animation-reverse absolute -right-1/4 top-1/4 h-[80vh] w-[80vh] rounded-full opacity-[0.04]"
        style={{
          background: 'radial-gradient(circle, oklch(0.5 0.1 200) 0%, transparent 70%)',
        }}
      />
      <div 
        className="float-animation absolute bottom-0 left-1/3 h-[70vh] w-[70vh] rounded-full opacity-[0.03]"
        style={{
          background: 'radial-gradient(circle, oklch(0.55 0.12 280) 0%, transparent 70%)',
        }}
      />
      <div 
        className="float-animation-reverse absolute -bottom-1/4 right-1/4 h-[50vh] w-[50vh] rounded-full opacity-[0.02]"
        style={{
          background: 'radial-gradient(circle, oklch(0.4 0.08 220) 0%, transparent 70%)',
        }}
      />
      
      {/* Subtle noise texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  )
}
