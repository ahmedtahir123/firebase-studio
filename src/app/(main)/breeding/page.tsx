import { PageHeader } from '@/components/shared/page-header';

export default function BreedingPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Breeding Program"
        description="Manage breeding stock, track events, and monitor offspring."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Breeding Module Coming Soon
          </h3>
          <p className="text-sm text-muted-foreground">
            Check back later for breeding management features.
          </p>
        </div>
      </div>
    </div>
  );
}
