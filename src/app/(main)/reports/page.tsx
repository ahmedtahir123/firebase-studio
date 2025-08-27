import { PageHeader } from '@/components/shared/page-header';

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Farm Reports"
        description="Generate and view reports on various aspects of your farm."
      />
       <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Reports Module Coming Soon
          </h3>
          <p className="text-sm text-muted-foreground">
            Check back later for reporting features.
          </p>
        </div>
      </div>
    </div>
  );
}
