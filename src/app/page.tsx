
import Link from "next/link";

const services = [
  {
    name: "Haircut & Styling",
    category: "HAIR CARE",
    price: "$35",
    duration: "45 min",
    image:
      "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=900",
    description:
      "Professional haircut and styling to bring out your natural beauty.",
  },
  {
    name: "Facial Treatment",
    category: "SKIN CARE",
    price: "$50",
    duration: "60 min",
    image:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900",
    description:
      "Relaxing facial treatments for refreshed, healthy-looking skin.",
  },
  {
    name: "Manicure & Pedicure",
    category: "NAIL CARE",
    price: "$40",
    duration: "50 min",
    image:
      "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900",
    description:
      "Give your hands and feet a beautiful and refreshing experience.",
  },
];

const features = [
  {
    icon: "✦",
    title: "Professional Care",
    description:
      "Our beauty professionals focus on your individual needs and provide attentive salon care.",
    button: "Explore Services",
    link: "/services",
  },
  {
    icon: "♡",
    title: "Quality Treatments",
    description:
      "Discover carefully selected beauty services designed to make you feel confident.",
    button: "View Treatments",
    link: "/services",
  },
  {
    icon: "◷",
    title: "Easy Booking",
    description:
      "Choose a service, select your preferred date and request your appointment online.",
    button: "Book Appointment",
    link: "/sign-in",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose Your Service",
    description:
      "Explore our salon services and find the treatment you love.",
  },
  {
    number: "02",
    title: "Book Your Appointment",
    description:
      "Choose your preferred date and time and submit your request.",
  },
  {
    number: "03",
    title: "Enjoy Your Visit",
    description:
      "Visit the salon and enjoy your selected beauty treatment.",
  },
];

const testimonials = [
  {
    name: "Sarah Ahmed",
    review:
      "Amazing service! The booking process was simple and the overall experience was wonderful.",
  },
  {
    name: "Nusrat Jahan",
    review:
      "I loved the experience. The services were excellent and everything was well organized.",
  },
  {
    name: "Ayesha Rahman",
    review:
      "A beautiful experience from booking to treatment. Highly recommended!",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-white text-[#351B27]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#351B27] text-white">
        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-10">

          <div className="relative z-10">
            <span className="inline-block rounded-full border border-pink-300/40 bg-pink-300/10 px-5 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-pink-200">
              Welcome to SalonBook
            </span>

            <h1 className="mt-7 font-serif text-5xl font-bold leading-[1.15] sm:text-6xl lg:text-7xl">
              Beauty Begins
              <span className="mt-2 block text-pink-300">
                With Self-Care.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              Discover premium beauty treatments, personalized salon
              care and a seamless way to book your next appointment.
              Take a moment for yourself and let your beauty shine.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="rounded-full bg-pink-500 px-8 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-pink-600"
              >
                Explore Our Services →
              </Link>

              <Link
                href="/sign-in"
                className="rounded-full border border-white/50 px-8 py-4 text-sm font-bold text-white transition hover:bg-white hover:text-[#351B27]"
              >
                Book Appointment
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/15 pt-8">
              <div>
                <p className="font-serif text-3xl font-bold text-pink-300">
                  Beauty
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Personalized Care
                </p>
              </div>

              <div>
                <p className="font-serif text-3xl font-bold text-pink-300">
                  Easy
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Online Booking
                </p>
              </div>

              <div>
                <p className="font-serif text-3xl font-bold text-pink-300">
                  Quality
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Beauty Services
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full border border-pink-300/30" />

            <img
              src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1100"
              alt="Elegant luxury beauty salon interior"
              className="relative h-[380px] w-full rounded-[35px] object-cover shadow-2xl sm:h-[510px]"
            />

            <div className="absolute -bottom-6 left-5 rounded-2xl bg-white p-5 text-[#351B27] shadow-xl sm:left-[-25px]">
              <p className="font-serif text-2xl font-bold">
                Your Beauty
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Our Passion & Care
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="px-5 py-24 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1000"
              alt="Professional salon beauty care"
              className="h-[350px] w-full rounded-[30px] object-cover sm:h-[460px]"
            />

            <div className="absolute -bottom-6 -right-3 rounded-2xl bg-[#351B27] p-6 text-white shadow-xl sm:-right-6">
              <p className="font-serif text-2xl font-bold text-pink-300">
                SalonBook
              </p>
              <p className="mt-1 text-xs text-white/70">
                Beauty & Care Experience
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-600">
              About Us
            </p>

            <h2 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Feel Beautiful.
              <span className="block text-pink-600">
                Feel Confident.
              </span>
            </h2>

            <p className="mt-7 leading-8 text-gray-600">
              SalonBook is designed to make your salon experience
              easier and more convenient. Discover available beauty
              services, explore treatments and request appointments
              online.
            </p>

            <p className="mt-4 leading-8 text-gray-600">
              From choosing your favorite service to managing your
              appointments, we bring your salon experience together
              in one simple platform.
            </p>

            <Link
              href="/services"
              className="mt-8 inline-flex rounded-full bg-[#351B27] px-8 py-4 text-sm font-bold text-white transition hover:bg-pink-600"
            >
              Discover Our Services →
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED SERVICES */}
      <section className="bg-[#FFF6F9] px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-600">
              Our Services
            </p>

            <h2 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">
              Beauty Services For You
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-500">
              Explore a selection of salon treatments and find
              the right service for your beauty needs.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.name}
                className="group overflow-hidden rounded-[25px] bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-7">
                  <p className="text-xs font-bold tracking-[0.2em] text-pink-600">
                    {service.category}
                  </p>

                  <h3 className="mt-3 font-serif text-2xl font-bold">
                    {service.name}
                  </h3>

                  <p className="mt-4 min-h-[56px] text-sm leading-7 text-gray-500">
                    {service.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                    <div>
                      <p className="text-xs text-gray-400">Starting From</p>
                      <p className="mt-1 text-xl font-bold text-pink-600">
                        {service.price}
                      </p>
                    </div>

                    <p className="text-sm text-gray-500">
                      {service.duration}
                    </p>
                  </div>

                  <Link
                    href="/services"
                    className="mt-6 block rounded-full bg-[#351B27] px-6 py-4 text-center text-sm font-bold text-white transition hover:bg-pink-600"
                  >
                    Explore Service →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              href="/services"
              className="inline-block rounded-full border border-[#351B27] px-9 py-4 text-sm font-bold transition hover:bg-[#351B27] hover:text-white"
            >
              View All Services →
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-[#351B27] px-5 py-24 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-16 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">
              Why Choose SalonBook
            </p>

            <h2 className="mt-5 font-serif text-4xl font-bold sm:text-5xl">
              The Experience You Deserve
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-white/60">
              We make your beauty journey more comfortable,
              convenient and enjoyable.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-[25px] border border-white/10 bg-white/[0.06] p-9 text-center transition duration-300 hover:-translate-y-2 hover:border-pink-300/50 hover:bg-white/10"
              >
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-pink-300/50 bg-pink-300/10 text-4xl text-pink-300">
                  {feature.icon}
                </div>

                <h3 className="mt-7 font-serif text-2xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-4 min-h-[84px] text-sm leading-7 text-white/65">
                  {feature.description}
                </p>

                <Link
                  href={feature.link}
                  className="mt-7 inline-flex rounded-full border border-pink-300 px-7 py-3 text-sm font-bold text-pink-200 transition hover:bg-pink-500 hover:text-white"
                >
                  {feature.button} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-16 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-600">
              Easy Process
            </p>

            <h2 className="mt-5 font-serif text-4xl font-bold sm:text-5xl">
              How SalonBook Works
            </h2>
          </div>

          <div className="grid gap-12 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative text-center"
              >
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-pink-100 font-serif text-3xl font-bold text-pink-600">
                  {step.number}
                </div>

                <h3 className="mt-7 font-serif text-xl font-bold">
                  {step.title}
                </h3>

                <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-gray-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-[#FFF6F9] px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-600">
              Customer Reviews
            </p>

            <h2 className="mt-5 font-serif text-4xl font-bold sm:text-5xl">
              What Our Customers Say
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="rounded-[25px] bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-lg"
              >
                <div className="text-xl tracking-[0.2em] text-pink-500">
                  ★★★★★
                </div>

                <p className="mt-6 leading-8 text-gray-600">
                  “{item.review}”
                </p>

                <div className="mt-8 border-t border-gray-100 pt-5">
                  <h3 className="font-bold">{item.name}</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    SalonBook Customer
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL BOOKING CTA */}
      <section className="bg-[#351B27] px-5 py-24 text-center text-white sm:px-8">
        <div className="mx-auto max-w-3xl">

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">
            Your Beauty Journey Starts Here
          </p>

          <h2 className="mt-6 font-serif text-4xl font-bold leading-tight sm:text-6xl">
            Ready To Feel
            <span className="block text-pink-300">
              Beautiful?
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl leading-8 text-white/65">
            Discover your favorite beauty services and request
            your appointment today. Your perfect salon experience
            is just a few clicks away.
          </p>

          <Link
            href="/services"
            className="mt-10 inline-block rounded-full bg-pink-500 px-10 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-pink-600"
          >
            Book Your Appointment →
          </Link>
        </div>
      </section>

    </main>
  );
}
