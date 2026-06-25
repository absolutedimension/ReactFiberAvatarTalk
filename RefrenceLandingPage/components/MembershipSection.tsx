import { FadeIn } from './FadeIn';

export function MembershipSection() {
  return (
    <section className="bg-gray-50 py-24 text-gray-900" id="donate">
      <div className="mx-auto max-w-4xl px-6">
        <FadeIn>
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">
              Support Our Initiative
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">
              Donate to Make a Difference
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Your contribution helps us continue providing free resources, voice
              assistance, and impact stories for NGOs, educators, and changemakers
              worldwide. Every donation, big or small, fuels our mission.
            </p>
          </div>
        </FadeIn>
        <FadeIn delay={200}>
          <div className="flex justify-center">
            <a
              href="https://example.com/donate"
              className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-8 py-4 text-sm font-bold uppercase tracking-widest text-white shadow-lg transition hover:bg-brand-primary/80"
            >
              Donate Now
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
