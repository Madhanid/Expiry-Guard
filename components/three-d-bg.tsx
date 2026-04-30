"use client"

export function ThreeDBG() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-rose-50 to-pink-50" />

      <div className="absolute inset-0">
        {/* Large rotating cube */}
        <div
          className="absolute top-20 left-[10%] w-80 h-80 animate-float"
          style={{ animationDelay: "0s", animationDuration: "12s" }}
        >
          <div className="w-full h-full relative preserve-3d">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-200/40 to-pink-300/40 backdrop-blur-md border-2 border-rose-300/50 rounded-3xl transform rotate-x-45 rotate-y-45 shadow-[0_0_80px_rgba(253,164,175,0.5)]" />
          </div>
        </div>

        {/* Medium sphere with gradient */}
        <div
          className="absolute top-[60%] right-[12%] w-64 h-64 animate-float"
          style={{ animationDelay: "2s", animationDuration: "14s" }}
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-pink-200/50 to-rose-300/50 backdrop-blur-md border-2 border-pink-300/50 shadow-[0_0_100px_rgba(249,168,212,0.6)]" />
        </div>

        {/* Small rotating cube */}
        <div
          className="absolute top-[40%] left-[68%] w-48 h-48 animate-float"
          style={{ animationDelay: "4s", animationDuration: "10s" }}
        >
          <div className="w-full h-full relative preserve-3d">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-100/50 to-pink-200/50 backdrop-blur-md border-2 border-rose-200/50 rounded-2xl transform rotate-x-30 rotate-y-30 shadow-[0_0_70px_rgba(254,205,211,0.5)]" />
          </div>
        </div>

        {/* Large pyramid */}
        <div
          className="absolute bottom-[15%] left-[18%] w-56 h-56 animate-float"
          style={{ animationDelay: "1s", animationDuration: "13s" }}
        >
          <div className="w-full h-full relative preserve-3d">
            <div
              className="absolute inset-0 bg-gradient-to-b from-pink-300/50 to-rose-200/50 backdrop-blur-md border-2 border-pink-300/50 transform rotate-45 shadow-[0_0_90px_rgba(251,207,232,0.6)]"
              style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }}
            />
          </div>
        </div>

        {/* Additional floating spheres */}
        <div
          className="absolute top-[15%] right-[35%] w-32 h-32 animate-float"
          style={{ animationDelay: "3s", animationDuration: "9s" }}
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-rose-300/40 to-pink-200/40 backdrop-blur-md border-2 border-rose-300/50 shadow-[0_0_60px_rgba(251,113,133,0.5)]" />
        </div>

        <div
          className="absolute bottom-[35%] right-[22%] w-40 h-40 animate-float"
          style={{ animationDelay: "5s", animationDuration: "11s" }}
        >
          <div className="w-full h-full bg-gradient-to-br from-pink-100/50 to-rose-200/50 backdrop-blur-md border-2 border-pink-200/50 rounded-2xl transform rotate-45 shadow-[0_0_70px_rgba(255,228,230,0.5)]" />
        </div>

        {/* Torus/Ring shape */}
        <div
          className="absolute top-[50%] left-[45%] w-52 h-52 animate-float"
          style={{ animationDelay: "6s", animationDuration: "15s" }}
        >
          <div className="w-full h-full rounded-full border-[20px] border-rose-300/40 backdrop-blur-md shadow-[0_0_80px_rgba(253,164,175,0.5)]" />
        </div>
      </div>

      <div className="absolute inset-0 bg-[linear-gradient(rgba(253,164,175,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(253,164,175,0.06)_1px,transparent_1px)] bg-[size:80px_80px]" />
    </div>
  )
}
