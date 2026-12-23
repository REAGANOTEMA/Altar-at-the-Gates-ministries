import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';

const img = (name: string) => `${import.meta.env.BASE_URL}imgs/${name}`;

export default function FounderPage() {
  return (
    <>
      <PageHero image={img('vision-bearer-preaching-to-prayer-wariors.jpeg')} position="center 25%" kicker="The Founder" title="Evangelist Catherine Miriam Atiang Tagoboleka" subtitle="Founder & Vision Bearer  -  called by God to restore godly altars and deal with territorial gates." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-12 items-start">
          <Reveal className="lg:col-span-5">
            <div className="arch-frame">
              <MediaPlaceholder src={img('vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg')} label="Evangelist Catherine Miriam Atiang Tagoboleka teaching intercessors" aspect="aspect-[3/4]" className="rounded-t-[999px] rounded-b-sm" />
            </div>
            <div className="mt-6 bg-midnight text-ivory p-6 rounded-sm">
              <p className="font-accent text-gold text-xs tracking-[0.25em] uppercase mb-2">Founder & Vision Bearer</p>
              <p className="font-display text-2xl">Evangelist Catherine Miriam Atiang Tagoboleka</p>
              <p className="text-ivory/60 mt-2 text-sm">Born 1970, Tororo District  -  Saved 1991, Kenya  -  Based in Jinja, Uganda</p>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <MediaPlaceholder src={img('vision-bearer-apostle-catherine.jpeg')} label="Apostle Catherine portrait" aspect="aspect-[4/5]" className="rounded-sm" />
              <MediaPlaceholder src={img('vision-bearer-preaching-to-prayer-wariors.jpeg')} label="Preaching to prayer warriors" aspect="aspect-[4/5]" className="rounded-sm" />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <p className="section-kicker mb-4">Meet the Vision Bearer</p>
            <h2 className="section-title mb-5">A Life Surrendered to the Call</h2>
            <div className="gold-rule mb-7" />
            <div className="space-y-5 text-midnight/75 leading-relaxed text-lg">
              <p>Evangelist Catherine Miriam Atiang Tagoboleka is a Ugandan evangelist, intercessor, wife and mother called by God to operate in territorial warfare and altar restoration.</p>
              <p>She was born in 1970 in Tororo District and gave her life to Christ in 1991 at Kenya Assemblies of God Church in Mumias, Kenya. Her journey has been marked by obedience, prayer, and a deep commitment to God's mandate over territories and nations.</p>
            </div>

            <div className="mt-10 grid sm:grid-cols-2 gap-6">
              <div className="bg-white border border-gold/10 p-6 rounded-sm shadow-card">
                <h3 className="font-display text-xl text-midnight mb-3">Ministry Journey</h3>
                <ul className="space-y-2 text-sm text-midnight/70">
                  <li>• Apostle Julius P. Oyet  -  Deliverance Church.</li>
                  <li>• World Trumpet Mission  -  Trumpet Centre Church, seven years.</li>
                  <li>• Harvest Church Fellowship  -  Women's Leader, 2010 - 2020.</li>
                  <li>• Street Evangelism  -  Outreach Ministries.</li>
                </ul>
              </div>
              <div className="bg-white border border-gold/10 p-6 rounded-sm shadow-card">
                <h3 className="font-display text-xl text-midnight mb-3">Prophetic Mantle</h3>
                <ul className="space-y-2 text-sm text-midnight/70">
                  <li>• Territorial intercession.</li>
                  <li>• Breaking evil altars.</li>
                  <li>• Prayer movements.</li>
                  <li>• Spiritual mapping.</li>
                </ul>
              </div>
            </div>

            <div className="mt-8 bg-ivory border border-gold/10 p-7 rounded-sm">
              <h3 className="font-display text-2xl text-midnight mb-4">Her Calling Confirmed</h3>
              <div className="space-y-3 text-midnight/75">
                <p><span className="text-gold-dark font-semibold">1997:</span> Calling prophesied by Apostle Julius Oyet.</p>
                <p><span className="text-gold-dark font-semibold">2003:</span> Confirmation by Apostle Thinka.</p>
                <p><span className="text-gold-dark font-semibold">2012:</span> Training season through street evangelism.</p>
                <p><span className="text-gold-dark font-semibold">2015:</span> Divine revelation concerning national gates and godly altar restoration.</p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="font-display text-2xl text-midnight mb-3">Her Ministry Today</h3>
              <p className="text-midnight/75 leading-relaxed">She leads national and international prayer missions, oversees altar centers, raises intercessors and coordinates conferences at spiritual gates.</p>
            </div>

            <blockquote className="mt-10 p-8 bg-midnight text-ivory rounded-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-gold" />
              <p className="font-display text-2xl sm:text-3xl italic leading-relaxed text-ivory/95">"I count it all joy to serve the Lord at the gates and altars of nations."</p>
              <footer className="mt-4 text-gold font-accent tracking-wider text-sm"> -  Evangelist Catherine Tagoboleka</footer>
            </blockquote>
            <div className="mt-8">
              <MediaPlaceholder src={img('vision-bearer-teaching.jpeg')} label="Evangelist Catherine teaching" aspect="aspect-[16/9]" className="rounded-sm" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
