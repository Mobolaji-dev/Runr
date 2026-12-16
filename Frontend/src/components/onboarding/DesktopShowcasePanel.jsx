import { Lock, ShieldCheck, Star } from 'lucide-react'
import campusHero from '../../assets/images/campus-hero.jpg'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'

/**
 * Dark rounded showcase frame with an angled live Runr desktop workspace preview.
 * Shared across the Sana-inspired desktop Intro and Login/Onboarding screens.
 */
function DesktopShowcasePanel() {
  return (
    <div className="relative h-full min-w-0 overflow-hidden rounded-[22px] bg-[#0b1510] shadow-[0_24px_60px_rgba(4,35,18,0.16)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-[320px] w-[320px] rounded-full bg-primary/15 blur-3xl"
      />

      {/* Angled app window frame */}
      <div className="absolute top-[36px] right-[-36px] bottom-[-28px] left-[42px] overflow-hidden rounded-tl-[18px] border border-white/12 bg-[#101c16] shadow-2xl [transform:perspective(1200px)_rotateY(-9deg)_rotateX(3deg)]">
        {/* Window top bar */}
        <div className="flex h-9 items-center justify-between border-b border-white/8 bg-[#0c1611] px-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <span className="text-[10.5px] font-medium text-white/45">runr · campus workspace</span>
          <span className="w-10" />
        </div>

        {/* Mock app interior */}
        <div className="grid h-[calc(100%-36px)] grid-cols-[132px_1fr]">
          {/* Mini sidebar */}
          <div className="border-r border-white/8 bg-[#0c1711] p-3 text-[11px]">
            <p className="font-bricolage px-2 text-[15px] font-extrabold text-white">Runr</p>
            <div className="mt-4 space-y-1 text-white/55">
              <div className="rounded-[7px] bg-[#1a3425] px-2.5 py-1.5 font-bold text-primary-bright">
                Market
              </div>
              <div className="px-2.5 py-1.5">Browse</div>
              <div className="px-2.5 py-1.5">My errands</div>
              <div className="px-2.5 py-1.5">Payouts</div>
            </div>
            <div className="mt-6 border-t border-white/8 pt-3 text-[10px] text-white/45">
              <p className="px-2 font-bold tracking-wider uppercase text-white/35">Status</p>
              <div className="mt-2 flex items-center gap-1.5 px-2 text-primary-bright">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Escrow active</span>
              </div>
            </div>
          </div>

          {/* Main preview cards */}
          <div className="p-6">
            <p className="font-bricolage text-[20px] leading-[24px] font-bold text-white">
              Welcome, Comrade
            </p>
            <p className="mt-0.5 text-[13px] font-medium text-white/45">
              What do you need handled on campus today?
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3.5">
              {/* Card 1: Campus parcel photo */}
              <div className="flex flex-col justify-between rounded-[14px] border border-white/10 bg-[#182920] p-3">
                <p className="text-[11px] leading-[15px] font-bold text-white">
                  Pick up a parcel from Main Gate
                </p>
                <div className="relative my-3 h-[118px] overflow-hidden rounded-[10px]">
                  <img
                    src={campusHero}
                    width={780}
                    height={1040}
                    decoding="async"
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-numbers font-bold text-primary-bright">₦2,000</span>
                  <span className="text-white/50">Moremi Hall</span>
                </div>
              </div>

              {/* Card 2: Emerald escrow card */}
              <div className="flex flex-col justify-between rounded-[14px] border border-primary/30 bg-[#132b1e] p-3">
                <p className="text-[11px] leading-[15px] font-bold text-white">
                  Protected by Novac escrow
                </p>
                <div className="my-3 flex h-[118px] flex-col justify-between rounded-[10px] bg-primary p-3 text-on-primary">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-on-primary/15">
                    <Icon icon={Lock} size={13} strokeWidth={2.4} />
                  </span>
                  <div>
                    <p className="font-numbers text-[18px] leading-none font-extrabold">₦2,500</p>
                    <p className="mt-1 text-[9.5px] leading-[12px] font-bold opacity-80">
                      Held until both parties confirm
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10.5px] font-medium text-primary-bright">
                  <Icon icon={ShieldCheck} size={12} />
                  <span>Zero blind pay</span>
                </div>
              </div>

              {/* Card 3: Verified runner card */}
              <div className="flex flex-col justify-between rounded-[14px] border border-white/10 bg-[#17211d] p-3">
                <p className="text-[11px] leading-[15px] font-bold text-white">
                  Verified runners near you
                </p>
                <div className="my-3 flex h-[118px] flex-col items-center justify-center gap-2 rounded-[10px] bg-white/5 p-2 text-center">
                  <Avatar name="Amara O." size="md" className="h-12 w-12" alt="" />
                  <div>
                    <p className="text-[11.5px] font-bold text-white">Amara O.</p>
                    <p className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300">
                      <Star size={10} className="fill-amber-400 text-amber-400" />
                      <span className="font-numbers">4.9</span>
                    </p>
                  </div>
                </div>
                <span className="text-[10.5px] text-white/50">0.4 km away</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesktopShowcasePanel
