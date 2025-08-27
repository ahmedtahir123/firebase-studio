import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AppLogo } from '@/components/shared/icons';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 flex items-center gap-2">
        <AppLogo className="w-8 h-8 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">
          Baqra Mandi Manager
        </h1>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center md:text-left">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">
                Modernizing Livestock Management
              </h2>
              <p className="text-lg text-muted-foreground">
                A complete solution for farmers, traders, and breeders in
                Pakistan. Digitize your operations from record-keeping to sales.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button asChild size="lg">
                  <Link href="/dashboard">
                    Admin Portal <ArrowRight className="ml-2" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/my-animals">
                    Customer Portal <ArrowRight className="ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="flex justify-center">
              <Card className="overflow-hidden rounded-2xl shadow-2xl w-full max-w-md">
                <CardContent className="p-0">
                  <Image
                    src="https://picsum.photos/600/500"
                    alt="A healthy cow in a field"
                    data-ai-hint="cow field"
                    width={600}
                    height={500}
                    className="object-cover w-full h-full"
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <footer className="p-4 text-center text-muted-foreground text-sm">
        © {new Date().getFullYear()} Baqra Mandi Manager. All Rights Reserved.
      </footer>
    </div>
  );
}
