import Link from 'next/link'
import { SITE, PRICING } from '@/lib/config'
import { supabase } from '@/lib/supabase'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import Marquee from '@/components/Marquee'
import LatestArrivalsSlider from '@/components/LatestArrivalsSlider'
import PricingCard from '@/components/PricingCard'
import TopMockupsSection from '@/components/TopMockupsSection'
import GetAccessButton from '@/components/GetAccessButton'
import BlackFridayBanner from '@/components/BlackFridayBanner'
import CategoryRow from '@/components/CategoryRow'
import FreeMockupSection from '@/components/FreeMockupSection'
import styles from './page.module.css'

export const revalidate = 60

export default async function Home() {
    const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })

  const all = products || []
  const latest = all.slice(0, 12)

  // Best Sellers above is hand-curated via `sort_order`, so it doesn't
  // reliably surface what was just uploaded. This is a separate, strictly
  // chronological cut of the same active-products list, sorted by
  // `created_at` (set automatically by Supabase the moment a product is
  // inserted) so it always reflects what's actually newest.
  const newestFirst = [...all].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
    const latestArrivals = newestFirst.slice(0, 8)

  // Only the preview fields go to the client component — download_url is
  // handed out by /api/lead-magnet after an email is submitted.
  const leadMagnetProduct = all.find(p => p.is_lead_magnet)
  const leadMagnet = leadMagnetProduct
    ? { title: leadMagnetProduct.title as string, image_default: leadMagnetProduct.image_default as string }
    : null

  return (
    <>
      <Nav />
      <main className={styles.main}>
        <BlackFridayBanner />

        <section className={styles.hero}>
                    <h1 className={styles.heroDesc}>
            {SITE.description.split('\n').map((line, i, arr) => (
              <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
            ))}
          </h1>
          <div className={styles.heroCtas}>
            <Link href="/mockups" className="btn-primary">
              Browse mockups
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M2.5 7.5h10M8.5 4l3.5 3.5L8.5 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
            <GetAccessButton className={`btn-ghost ${styles.heroAccessBtn}`}>
              Get access from {PRICING.amount}
            </GetAccessButton>
          </div>
        </section>


        {latestArrivals.length > 0 && (
          <section className={`${styles.section} section ${styles.latestSection}`}>
            <div className="container">
              <LatestArrivalsSlider products={latestArrivals} />
            </div>
          </section>
        )}

        {all.length > 0 && (
          <section className={`${styles.section} section ${styles.categorySection}`}>
            <div className="container">
              <CategoryRow products={all} />
            </div>
          </section>
        )}

        <section className={`section ${styles.founderSection}`}>
          <div className="container">
            <div className={styles.founderRow}>
              <img src="/founder-portrait.png" alt={SITE.founderName} className={styles.founderImg} />
              <div className={styles.founder}>
                <p className="label">About GrafikJAM</p>
         <h2 className="display-sm">Mockups built for real branding work</h2>
                <div className={styles.founderBio}>
                  {SITE.founderBio.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
                </div>
                <p className={styles.sig}>{SITE.founderName}</p>
              </div>
            </div>
          </div>
        </section>

        {latest.length > 0 && (
          <section className={`${styles.section} section ${styles.bestSellersSection}`}>
            <div className="container">
              <TopMockupsSection products={latest} />
              <div className={styles.viewAll}>
                <Link href="/mockups" className="btn-ghost">
                  View all mockups
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 6.5h9M7.5 3l3 3.5-3 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </Link>
              </div>
            </div>
          </section>
        )}

    
        <section className={styles.pricingSection}>
          <div className={styles.pricingStack}>
            {all.length > 0 && (
              <div className={styles.pricingMarquee}>
                <Marquee products={[...all].reverse()} direction="right" speed={7} />
              </div>
            )}
            <div className={`container ${styles.pricingCardWrap}`}>
              <PricingCard />
            </div>
          </div>
        </section>



        {leadMagnet && (
          <section className={styles.freeSection}>
            <div className="container">
              <FreeMockupSection leadMagnet={leadMagnet} />
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
