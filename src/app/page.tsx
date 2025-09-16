import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, SlidersHorizontal, BrainCircuit, AreaChart } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function Home() {
  const features = [
    {
      icon: <SlidersHorizontal className="h-8 w-8 text-primary" />,
      title: 'Dynamic Simulation',
      description: 'Model your SaaS future. Instantly see the impact of changes to ARPA, churn, and CAC on your bottom line.',
    },
    {
      icon: <AreaChart className="h-8 w-8 text-primary" />,
      title: 'KPI Dashboards',
      description: 'Visualize your key metrics with beautiful, interactive charts. Track MRR, customer growth, and more.',
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-primary" />,
      title: 'AI-Powered Insights',
      description: 'Go beyond the numbers. Get actionable, AI-driven advice to improve profitability and business health.',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="text-xl font-bold font-headline">Audio Jones</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/signin">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/signin">Get Started Free</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 text-center md:px-6 md:py-32">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-4xl font-headline font-bold tracking-tighter sm:text-5xl md:text-6xl">
              From Guesswork to Growth
            </h1>
            <p className="mt-4 text-lg text-muted-foreground md:text-xl">
              Audio Jones is the SaaS profitability simulator that gives you decision-grade unit economics. If content is king, context is god.
            </p>
            <Button size="lg" className="mt-8" asChild>
              <Link href="/signin">Start Your Free Project</Link>
            </Button>
          </div>
          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="absolute -inset-2 rounded-lg bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 opacity-75 blur"></div>
            <Image
              src="https://picsum.photos/seed/dashboard-ui/1200/700"
              alt="Audio Jones Dashboard"
              width={1200}
              height={700}
              className="relative rounded-lg border shadow-2xl"
              data-ai-hint="dashboard ui"
              priority
            />
          </div>
        </section>

        <section id="features" className="bg-card/50 py-24 sm:py-32">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-headline font-bold tracking-tight sm:text-4xl">
                Everything You Need to Model Profitability
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Powerful features to help you understand and optimize your SaaS business.
              </p>
            </div>
            <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="flex flex-col items-center text-center p-6 rounded-lg transition-all hover:bg-card">
                  {feature.icon}
                  <h3 className="mt-4 text-xl font-semibold font-headline">{feature.title}</h3>
                  <p className="mt-2 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-24 md:px-6">
          <div className="grid items-center gap-16 md:grid-cols-2">
            <div>
              <h2 className="text-3xl font-headline font-bold tracking-tight sm:text-4xl">
                Built for Founders, by Founders
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Stop flying blind. Make informed decisions with confidence and build a more profitable SaaS business.
              </p>
              <ul className="mt-6 space-y-4">
                {[
                  'Unlimited scenarios for pro users',
                  'CSV, Stripe, and HubSpot imports',
                  'Beautiful PDF exports for stakeholders',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="font-headline">Try It Now</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Get started with a demo project and see how Audio Jones can transform your financial planning.
                </p>
                <Button className="mt-6 w-full" size="lg" asChild>
                  <Link href="/signin">Sign Up for Free</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card/50">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-6 text-center md:flex-row md:px-6">
          <div className="flex items-center gap-2">
            <Logo />
            <p className="text-sm font-semibold">Audio Jones</p>
          </div>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Audio Jones. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
